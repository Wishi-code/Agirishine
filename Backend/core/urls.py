
from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.RegistrationView.as_view(), name='register'),

    path('profile/', views.UserProfileView.as_view(), name='profile'),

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

    path(
        'orders/',
        views.OrderCreateView.as_view(),
        name='order-create'
    ),

    path(
        'orders/<int:pk>/status/',
        views.OrderStatusUpdateView.as_view(),
        name='order-status-update'
    ),
]
