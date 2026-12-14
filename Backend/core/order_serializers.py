
from django.db import transaction
from rest_framework import serializers

from .models import Order, Produce, Payment, UserProfile


class OrderSerializer(serializers.ModelSerializer):
    produce_name = serializers.CharField(
        source='produce.name',
        read_only=True
    )

    farmer_name = serializers.CharField(
        source='produce.farmer_name',
        read_only=True
    )

    buyer_username = serializers.CharField(
        source='buyer.username',
        read_only=True
    )

    farmer_mpesa_number = serializers.SerializerMethodField()
    payment_status = serializers.SerializerMethodField()
    mpesa_receipt_number = serializers.SerializerMethodField()

    total_price = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id',
            'produce',
            'produce_name',
            'farmer_name',
            'farmer_mpesa_number',
            'buyer',
            'buyer_username',
            'buyer_name',
            'buyer_phone',
            'buyer_location',
            'quantity',
            'price_at_order',
            'total_price',
            'status',
            'payment_status',
            'mpesa_receipt_number',
            'created_at'
        ]

        read_only_fields = [
            'buyer',
            'buyer_username',
            'price_at_order',
            'status',
            'payment_status',
            'mpesa_receipt_number',
            'created_at'
        ]

    def get_total_price(self, obj):
        return obj.quantity * obj.price_at_order

    def get_farmer_mpesa_number(self, obj):
        farmer = obj.produce.farmer

        if not farmer:
            return ''

        try:
            profile = farmer.profile
            return profile.mpesa_number or ''
        except UserProfile.DoesNotExist:
            return ''

    def get_payment_status(self, obj):
        payment = obj.payments.order_by('-created_at').first()

        if payment:
            return payment.status

        return 'Unpaid'

    def get_mpesa_receipt_number(self, obj):
        payment = obj.payments.order_by('-created_at').first()

        if payment:
            return payment.mpesa_receipt_number

        return ''

    def validate(self, data):
        produce = data.get('produce')
        quantity = data.get('quantity')

        if not produce:
            raise serializers.ValidationError(
                'Please select a produce item.'
            )

        if quantity is None or quantity < 1:
            raise serializers.ValidationError(
                'Order quantity must be at least 1.'
            )

        if quantity > produce.quantity:
            raise serializers.ValidationError(
                'Requested quantity exceeds available stock.'
            )

        return data

    @transaction.atomic
    def create(self, validated_data):
        produce_id = validated_data['produce'].id

        produce = Produce.objects.select_for_update().get(
            id=produce_id
        )

        quantity = validated_data['quantity']

        if quantity > produce.quantity:
            raise serializers.ValidationError(
                'Not enough stock available.'
            )

        request = self.context.get('request')

        if request and request.user.is_authenticated:
            validated_data['buyer'] = request.user

        validated_data['produce'] = produce
        validated_data['price_at_order'] = produce.price

        order = super().create(validated_data)

        produce.quantity -= quantity
        produce.save(update_fields=['quantity'])

        return order


class OrderStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = ['status']
