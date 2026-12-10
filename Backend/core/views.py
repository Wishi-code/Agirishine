
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import (
    AllowAny,
    IsAuthenticated,
    IsAuthenticatedOrReadOnly,
)

from .models import Produce, Order, UserProfile
from .serializers import (
    ProduceSerializer,
    RegistrationSerializer,
    UserProfileSerializer,
)
from .order_serializers import OrderSerializer, OrderStatusSerializer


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

        serializer.save(buyer=self.request.user)


# Update order status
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

        order.status = new_status
        order.save()

        return Response({
            'message': 'Order status updated successfully.',
            'order_id': order.id,
            'status': order.status
        })
