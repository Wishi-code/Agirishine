
from django.urls import path
from . import views

urlpatterns = [
    path(
        'register/',
        views.RegistrationView.as_view(),
        name='register'
    ),

    path(
        'profile/',
        views.UserProfileView.as_view(),
        name='profile'
    ),

    path(
        'produce/',
        views.ProduceListCreateView.as_view(),
        name='produce-list-create'
    ),

    path(
        'produce/<int:pk>/',
        views.ProduceDetailView.as_view(),
        name='produce-detail'
    ),

    # Order creation - support both frontend URLs
    path(
        'orders/',
        views.OrderCreateView.as_view(),
        name='order-create'
    ),

    path(
        'orders/create/',
        views.OrderCreateView.as_view(),
        name='order-create-alias'
    ),

    path(
        'orders/<int:pk>/status/',
        views.OrderStatusUpdateView.as_view(),
        name='order-status-update'
    ),

    path(
        'notifications/',
        views.NotificationListView.as_view(),
        name='notification-list'
    ),

    path(
        'notifications/unread-count/',
        views.UnreadNotificationCountView.as_view(),
        name='unread-notification-count'
    ),

    path(
        'notifications/<int:pk>/read/',
        views.NotificationMarkReadView.as_view(),
        name='notification-mark-read'
    ),

    path(
        'payments/mpesa/',
        views.MpesaPaymentView.as_view(),
        name='mpesa-payment'
    ),

    path(
        'payments/mpesa/callback/',
        views.MpesaCallbackView.as_view(),
        name='mpesa-callback'
    ),
]
