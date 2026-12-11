
from decimal import Decimal, InvalidOperation

from django.db import transaction

from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import (
    AllowAny,
    IsAuthenticated,
    IsAuthenticatedOrReadOnly,
)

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
from .mpesa import initiate_stk_push


# Helper function to get the logged-in user's role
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
            serializer = UserProfileSerializer(profile)

            return Response(serializer.data)

        except UserProfile.DoesNotExist:
            return Response(
                {'error': 'User profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )


# Produce marketplace
class ProduceListCreateView(generics.ListCreateAPIView):
    queryset = Produce.objects.all().order_by('-created_at')
    serializer_class = ProduceSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def perform_create(self, serializer):
        if get_user_role(self.request.user) != 'Farmer':
            from rest_framework.exceptions import PermissionDenied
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
            from rest_framework.exceptions import PermissionDenied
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
            from rest_framework.exceptions import PermissionDenied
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
            from rest_framework.exceptions import PermissionDenied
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


# Notifications for farmers and buyers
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

        unread_count = Notification.objects.filter(
            user=request.user,
            is_read=False
        ).count()

        return Response({
            'unread_count': unread_count
        })


# Mark a notification as read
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


# M-Pesa payment initiation
class MpesaPaymentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if get_user_role(request.user) != 'Buyer':
            return Response(
                {
                    'error': (
                        'Only registered buyers can make payments.'
                    )
                },
                status=status.HTTP_403_FORBIDDEN
            )

        order_id = request.data.get('order_id')
        phone_number = request.data.get('phone_number')

        if not order_id or not phone_number:
            return Response(
                {
                    'error': (
                        'Order ID and M-Pesa phone number are required.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            order = Order.objects.get(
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

        phone_number = (
            phone_number.strip()
            .replace(' ', '')
            .replace('-', '')
        )

        if phone_number.startswith('0') and len(phone_number) == 10:
            phone_number = '254' + phone_number[1:]

        elif phone_number.startswith('+254'):
            phone_number = phone_number[1:]

        if not (
            phone_number.startswith('254')
            and len(phone_number) == 12
            and phone_number.isdigit()
        ):
            return Response(
                {
                    'error': (
                        'Enter a valid Kenyan M-Pesa phone number.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        amount = Decimal(order.quantity) * order.price_at_order

        if (
            amount <= 0
            or amount != amount.to_integral_value()
        ):
            return Response(
                {
                    'error': (
                        'This order total must be a positive whole '
                        'number of Kenya shillings for M-Pesa payment.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        existing_payment = Payment.objects.filter(
            order=order,
            status='Pending'
        ).first()

        if existing_payment:
            return Response(
                {
                    'error': (
                        'A payment is already pending for this order. '
                        'Please wait for its result.'
                    )
                },
                status=status.HTTP_409_CONFLICT
            )

        if Payment.objects.filter(
            order=order,
            status='Success'
        ).exists():
            return Response(
                {
                    'error': 'This order has already been paid.'
                },
                status=status.HTTP_409_CONFLICT
            )

        payment = Payment.objects.create(
            order=order,
            phone_number=phone_number,
            amount=amount
        )

        try:
            result = initiate_stk_push(
                phone_number=phone_number,
                amount=int(amount),
                account_reference=f'Order{order.id}'
            )

            checkout_request_id = result.get(
                'CheckoutRequestID'
            )

            merchant_request_id = result.get(
                'MerchantRequestID'
            )

            if not checkout_request_id:
                payment.status = 'Failed'
                payment.result_description = result.get(
                    'errorMessage',
                    'Safaricom did not return a checkout request ID.'
                )
                payment.save()

                return Response(
                    {'error': payment.result_description},
                    status=status.HTTP_502_BAD_GATEWAY
                )

            payment.checkout_request_id = checkout_request_id
            payment.merchant_request_id = merchant_request_id or ''
            payment.save()

            return Response(
                {
                    'message': (
                        'M-Pesa payment prompt sent. Check your phone.'
                    ),
                    'payment': PaymentSerializer(payment).data,
                },
                status=status.HTTP_200_OK
            )

        except Exception as error:
            payment.status = 'Failed'
            payment.result_description = str(error)
            payment.save()

            return Response(
                {'error': str(error)},
                status=status.HTTP_502_BAD_GATEWAY
            )


# Safaricom M-Pesa payment callback
class MpesaCallbackView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        callback_data = request.data.get('Body', {}).get(
            'stkCallback'
        )

        if not callback_data:
            return Response(
                {
                    'ResultCode': 1,
                    'ResultDesc': 'Invalid callback data.'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        checkout_request_id = callback_data.get(
            'CheckoutRequestID'
        )

        result_code = callback_data.get('ResultCode')
        result_description = callback_data.get(
            'ResultDesc', ''
        )

        if not checkout_request_id or result_code is None:
            return Response(
                {
                    'ResultCode': 1,
                    'ResultDesc': 'Missing callback transaction details.'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            with transaction.atomic():
                payment = Payment.objects.select_for_update().get(
                    checkout_request_id=checkout_request_id
                )

                # Prevent duplicate callback processing
                if payment.status == 'Success':
                    return Response({
                        'ResultCode': 0,
                        'ResultDesc': 'Callback already processed.'
                    })

                payment.result_code = str(result_code)
                payment.result_description = result_description

                # Non-zero result means payment failed or was cancelled
                if str(result_code) != '0':
                    payment.status = 'Failed'
                    payment.save()

                    return Response({
                        'ResultCode': 0,
                        'ResultDesc': 'Callback processed.'
                    })

                # Extract successful transaction metadata
                metadata = callback_data.get(
                    'CallbackMetadata', {}
                ).get('Item', [])

                transaction_details = {
                    item.get('Name'): item.get('Value')
                    for item in metadata
                    if isinstance(item, dict)
                }

                receipt_number = transaction_details.get(
                    'MpesaReceiptNumber'
                )
                callback_amount = transaction_details.get('Amount')
                callback_phone = transaction_details.get(
                    'PhoneNumber'
                )

                if (
                    not receipt_number
                    or callback_amount is None
                    or callback_phone is None
                ):
                    payment.status = 'Failed'
                    payment.result_description = (
                        'Successful callback is missing required '
                        'transaction metadata.'
                    )
                    payment.save()

                    return Response({
                        'ResultCode': 0,
                        'ResultDesc': 'Callback processed.'
                    })

                try:
                    received_amount = Decimal(str(callback_amount))
                    received_phone = str(int(callback_phone))
                except (InvalidOperation, ValueError, TypeError):
                    payment.status = 'Failed'
                    payment.result_description = (
                        'Invalid payment metadata received.'
                    )
                    payment.save()

                    return Response({
                        'ResultCode': 0,
                        'ResultDesc': 'Callback processed.'
                    })

                # Verify the amount and phone against the original request
                if received_amount != payment.amount:
                    payment.status = 'Failed'
                    payment.result_description = (
                        'Payment amount does not match the requested amount.'
                    )
                    payment.save()

                    return Response({
                        'ResultCode': 0,
                        'ResultDesc': 'Callback processed.'
                    })

                if received_phone != payment.phone_number:
                    payment.status = 'Failed'
                    payment.result_description = (
                        'Payment phone number does not match the request.'
                    )
                    payment.save()

                    return Response({
                        'ResultCode': 0,
                        'ResultDesc': 'Callback processed.'
                    })

                # Record the confirmed payment
                payment.status = 'Success'
                payment.mpesa_receipt_number = str(receipt_number)
                payment.result_description = result_description
                payment.save()

            return Response({
                'ResultCode': 0,
                'ResultDesc': 'Payment recorded successfully.'
            })

        except Payment.DoesNotExist:
            # Acknowledge unknown requests without creating payments
            return Response({
                'ResultCode': 0,
                'ResultDesc': 'Payment record not found.'
            })
