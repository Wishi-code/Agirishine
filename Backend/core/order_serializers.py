
from django.db import transaction
from rest_framework import serializers
from .models import Order, Produce


class OrderSerializer(serializers.ModelSerializer):
    produce_name = serializers.CharField(source='produce.name', read_only=True)
    farmer_name = serializers.CharField(source='produce.farmer_name', read_only=True)
    buyer_username = serializers.CharField(source='buyer.username', read_only=True)
    total_price = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id',
            'produce',
            'produce_name',
            'farmer_name',
            'buyer',
            'buyer_username',
            'buyer_name',
            'buyer_phone',
            'buyer_location',
            'quantity',
            'price_at_order',
            'total_price',
            'status',
            'created_at'
        ]

        read_only_fields = [
            'buyer',
            'buyer_username',
            'price_at_order',
            'status',
            'created_at'
        ]

    def get_total_price(self, obj):
        return obj.quantity * obj.price_at_order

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

        # Lock the produce record to prevent simultaneous
        # orders from overselling available stock.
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
