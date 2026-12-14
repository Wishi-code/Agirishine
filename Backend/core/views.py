
from decimal import Decimal

from django.db import transaction

from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import (
    AllowAny,
    IsAuthenticated,
    IsAuthenticatedOrReadOnly,
)
from rest_framework.exceptions import PermissionDenied

from .models import (
    Produce,
    Order,
    UserProfile,
    Notification,
    Payment,
)

from .serializers import (
    ProduceSerializer,
    RegistrationSerializer,
    UserProfileSerializer,
    NotificationSerializer,
)

from .order_serializers import (
    OrderSerializer,
    OrderStatusSerializer,
)

from .payment_serializers import PaymentSerializer


def get_user_role(user):
    try:
        return user.profile.role
    except UserProfile.DoesNotExist:
        return None


# Registration
class RegistrationView(generics.CreateAPIView):
    serializer_class = RegistrationSerializer
    permission_classes = [AllowAny]


# Logged-in user's profile
class UserProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            profile = UserProfile.objects.get(user=request.user)
            return Response(UserProfileSerializer(profile).data)

        except UserProfile.DoesNotExist:
            return Response(
                {'error': 'User profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

    def patch(self, request):
        try:
            profile = UserProfile.objects.get(user=request.user)

        except UserProfile.DoesNotExist:
            return Response(
                {'error': 'User profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = UserProfileSerializer(
            profile,
            data=request.data,
            partial=True
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response({
            'message': 'Profile updated successfully.',
            'profile': serializer.data
        })


# Produce marketplace
class ProduceListCreateView(generics.ListCreateAPIView):
    queryset = Produce.objects.all().order_by('-created_at')
    serializer_class = ProduceSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def perform_create(self, serializer):
        if get_user_role(self.request.user) != 'Farmer':
            raise PermissionDenied(
                'Only registered farmers can add produce.'
            )

        serializer.save(
            farmer=self.request.user,
            farmer_name=self.request.user.username
        )


# Individual produce details
class ProduceDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Produce.objects.all()
    serializer_class = ProduceSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def update(self, request, *args, **kwargs):
        produce = self.get_object()

        if (
            not request.user.is_authenticated
            or produce.farmer != request.user
            or get_user_role(request.user) != 'Farmer'
        ):
            raise PermissionDenied(
                'You can only edit your own produce listings.'
            )

        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        produce = self.get_object()

        if (
            not request.user.is_authenticated
            or produce.farmer != request.user
            or get_user_role(request.user) != 'Farmer'
        ):
            raise PermissionDenied(
                'You can only delete your own produce listings.'
            )

        return super().destroy(request, *args, **kwargs)


# Orders
class OrderCreateView(generics.ListCreateAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        role = get_user_role(user)

        if role == 'Buyer':
            return Order.objects.filter(
                buyer=user
            ).order_by('-created_at')

        if role == 'Farmer':
            return Order.objects.filter(
                produce__farmer=user
            ).order_by('-created_at')

        return Order.objects.none()

    def perform_create(self, serializer):
        if get_user_role(self.request.user) != 'Buyer':
            raise PermissionDenied(
                'Only registered buyers can place orders.'
            )

        order = serializer.save(buyer=self.request.user)

        farmer = order.produce.farmer

        if farmer:
            Notification.objects.create(
                user=farmer,
                order=order,
                title='New order received',
                message=(
                    f'{order.buyer_name} placed an order for '
                    f'{order.quantity} kg of {order.produce.name}.'
                )
            )


# Update order status and notify buyer
class OrderStatusUpdateView(generics.UpdateAPIView):
    serializer_class = OrderStatusSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if get_user_role(self.request.user) != 'Farmer':
            return Order.objects.none()

        return Order.objects.filter(
            produce__farmer=self.request.user
        )

    def update(self, request, *args, **kwargs):
        order = self.get_object()
        new_status = request.data.get('status')

        allowed_statuses = [
            'Accepted',
            'Rejected',
            'Completed'
        ]

        if new_status not in allowed_statuses:
            return Response(
                {'error': 'Invalid order status.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        previous_status = order.status
        order.status = new_status
        order.save(update_fields=['status'])

        if order.buyer and previous_status != new_status:
            notification_messages = {
                'Accepted': (
                    f'Your order for {order.quantity} kg of '
                    f'{order.produce.name} has been accepted by '
                    f'{order.produce.farmer_name}.'
                ),
                'Rejected': (
                    f'Your order for {order.quantity} kg of '
                    f'{order.produce.name} has been rejected by '
                    f'{order.produce.farmer_name}.'
                ),
                'Completed': (
                    f'Your order for {order.quantity} kg of '
                    f'{order.produce.name} has been marked as completed.'
                ),
            }

            Notification.objects.create(
                user=order.buyer,
                order=order,
                title=f'Order {new_status}',
                message=notification_messages[new_status]
            )

        return Response({
            'message': 'Order status updated successfully.',
            'order_id': order.id,
            'status': order.status
        })


# Notifications
class NotificationListView(generics.ListAPIView):
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if get_user_role(self.request.user) not in ['Farmer', 'Buyer']:
            return Notification.objects.none()

        return Notification.objects.filter(
            user=self.request.user
        ).order_by('-created_at')


# Unread notification count
class UnreadNotificationCountView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if get_user_role(request.user) not in ['Farmer', 'Buyer']:
            return Response({'unread_count': 0})

        count = Notification.objects.filter(
            user=request.user,
            is_read=False
        ).count()

        return Response({'unread_count': count})


# Mark notification as read
class NotificationMarkReadView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if get_user_role(request.user) not in ['Farmer', 'Buyer']:
            return Response(
                {
                    'error': (
                        'Only registered farmers and buyers '
                        'can update notifications.'
                    )
                },
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            notification = Notification.objects.get(
                pk=pk,
                user=request.user
            )

        except Notification.DoesNotExist:
            return Response(
                {'error': 'Notification not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        notification.is_read = True
        notification.save(update_fields=['is_read'])

        return Response({
            'message': 'Notification marked as read.'
        })


# Manual M-Pesa Send Money payment
class MpesaPaymentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if get_user_role(request.user) != 'Buyer':
            return Response(
                {'error': 'Only registered buyers can make payments.'},
                status=status.HTTP_403_FORBIDDEN
            )

        order_id = request.data.get('order_id')
        phone_number = str(
            request.data.get('phone_number', '')
        ).strip()

        receipt_number = str(
            request.data.get('mpesa_receipt_number', '')
        ).strip().upper()

        if not order_id or not phone_number or not receipt_number:
            return Response(
                {
                    'error': (
                        'Order ID, phone number and M-Pesa '
                        'transaction code are required.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            order = Order.objects.select_related(
                'produce',
                'produce__farmer'
            ).get(
                id=order_id,
                buyer=request.user
            )

        except Order.DoesNotExist:
            return Response(
                {'error': 'Order not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        if order.status == 'Rejected':
            return Response(
                {
                    'error': (
                        'Payment cannot be made for a rejected order.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        farmer = order.produce.farmer

        if not farmer:
            return Response(
                {'error': 'The farmer for this order could not be found.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            farmer_profile = farmer.profile
        except UserProfile.DoesNotExist:
            return Response(
                {'error': 'The farmer has not configured an M-Pesa number.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        receiving_number = farmer_profile.mpesa_number.strip()

        if not receiving_number:
            return Response(
                {
                    'error': (
                        'This farmer has not added an M-Pesa '
                        'receiving number yet.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Normalize buyer's phone number
        phone_number = (
            phone_number.replace(' ', '').replace('-', '')
        )

        if phone_number.startswith('+'):
            phone_number = phone_number[1:]

        if phone_number.startswith('0') and len(phone_number) == 10:
            phone_number = '254' + phone_number[1:]

        elif phone_number.startswith(('7', '1')) and len(phone_number) == 9:
            phone_number = '254' + phone_number

        if not (
            phone_number.startswith('254')
            and len(phone_number) == 12
            and phone_number.isdigit()
        ):
            return Response(
                {'error': 'Enter a valid Kenyan M-Pesa phone number.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Normalize farmer's receiving number
        receiving_number = (
            receiving_number.replace(' ', '').replace('-', '')
        )

        if receiving_number.startswith('+'):
            receiving_number = receiving_number[1:]

        if receiving_number.startswith('0') and len(receiving_number) == 10:
            receiving_number = '254' + receiving_number[1:]

        elif receiving_number.startswith(('7', '1')) and len(receiving_number) == 9:
            receiving_number = '254' + receiving_number

        if not (
            receiving_number.startswith('254')
            and len(receiving_number) == 12
            and receiving_number.isdigit()
        ):
            return Response(
                {
                    'error': (
                        'The farmer has entered an invalid '
                        'M-Pesa receiving number.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if len(receipt_number) < 8 or len(receipt_number) > 50:
            return Response(
                {'error': 'Enter a valid M-Pesa transaction code.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        amount = Decimal(order.quantity) * order.price_at_order

        if amount <= 0 or amount != amount.to_integral_value():
            return Response(
                {
                    'error': (
                        'Order total must be a positive whole number.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():
            if Payment.objects.filter(
                order=order,
                status='Success'
            ).exists():
                return Response(
                    {'error': 'This order has already been paid.'},
                    status=status.HTTP_409_CONFLICT
                )

            if Payment.objects.filter(
                order=order,
                status='Pending'
            ).exists():
                return Response(
                    {
                        'error': (
                            'A payment is already awaiting verification '
                            'for this order.'
                        )
                    },
                    status=status.HTTP_409_CONFLICT
                )

            if Payment.objects.filter(
                mpesa_receipt_number__iexact=receipt_number
            ).exists():
                return Response(
                    {
                        'error': (
                            'This M-Pesa transaction code '
                            'has already been submitted.'
                        )
                    },
                    status=status.HTTP_409_CONFLICT
                )

            payment = Payment.objects.create(
                order=order,
                phone_number=phone_number,
                farmer_mpesa_number=receiving_number,
                amount=amount,
                mpesa_receipt_number=receipt_number,
                status='Pending',
                result_description=(
                    'Awaiting administrator verification.'
                )
            )

        return Response(
            {
                'message': (
                    'Transaction code submitted successfully. '
                    'Your payment is awaiting verification.'
                ),
                'receiving_number': receiving_number,
                'payment': PaymentSerializer(payment).data
            },
            status=status.HTTP_201_CREATED
        )


# Legacy callback endpoint retained for existing URL configuration.
# Manual Send Money payments do not use STK Push callbacks.
class MpesaCallbackView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        return Response({
            'ResultCode': 0,
            'ResultDesc': 'Manual payment flow does not use callbacks.'
        })
