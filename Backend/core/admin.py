
from django.contrib import admin
from .models import Produce, Order


@admin.register(Produce)
class ProduceAdmin(admin.ModelAdmin):
    list_display = ('name', 'farmer_name', 'category', 'price', 'quantity', 'location')


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        'buyer_name',
        'produce',
        'quantity',
        'price_at_order',
        'status',
        'created_at'
    )

    list_filter = ('status', 'created_at')
    search_fields = ('buyer_name', 'buyer_phone', 'produce__name')

#Natal