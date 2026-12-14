
from django.contrib import admin

from .models import Produce, Order, Payment, UserProfile


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = (
        'user',
        'role',
        'phone',
        'location',
        'mpesa_number',
    )

    list_filter = ('role',)

    search_fields = (
        'user__username',
        'phone',
        'mpesa_number',
        'location',
    )


@admin.register(Produce)
class ProduceAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'farmer_name',
        'category',
        'price',
        'quantity',
        'location',
    )

    list_filter = ('category',)

    search_fields = (
        'name',
        'farmer_name',
        'location',
    )


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        'buyer_name',
        'produce',
        'quantity',
        'price_at_order',
        'status',
        'created_at',
    )

    list_filter = ('status', 'created_at')

    search_fields = (
        'buyer_name',
        'buyer_phone',
        'produce__name',
    )


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'order',
        'phone_number',
        'farmer_mpesa_number',
        'amount',
        'mpesa_receipt_number',
        'status',
        'created_at',
    )

    list_filter = (
        'status',
        'created_at',
    )

    search_fields = (
        'phone_number',
        'farmer_mpesa_number',
        'mpesa_receipt_number',
        'order__buyer_name',
        'order__produce__name',
    )

    readonly_fields = (
        'order',
        'phone_number',
        'farmer_mpesa_number',
        'amount',
        'mpesa_receipt_number',
        'merchant_request_id',
        'checkout_request_id',
        'created_at',
        'updated_at',
    )

    fieldsets = (
        ('Payment Information', {
            'fields': (
                'order',
                'phone_number',
                'farmer_mpesa_number',
                'amount',
            )
        }),
        ('M-Pesa Transaction', {
            'fields': (
                'mpesa_receipt_number',
                'status',
                'result_code',
                'result_description',
            )
        }),
        ('System Information', {
            'fields': (
                'merchant_request_id',
                'checkout_request_id',
                'created_at',
                'updated_at',
            )
        }),
    )
