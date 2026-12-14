
from rest_framework import serializers
from .models import Payment


class PaymentSerializer(serializers.ModelSerializer):
    order_id = serializers.IntegerField(
        source='order.id',
        read_only=True
    )

    farmer_mpesa_number = serializers.CharField(
        read_only=True
    )

    class Meta:
        model = Payment
        fields = [
            'id',
            'order_id',
            'phone_number',
            'farmer_mpesa_number',
            'amount',
            'status',
            'mpesa_receipt_number',
            'result_description',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'order_id',
            'farmer_mpesa_number',
            'amount',
            'status',
            'result_description',
            'created_at',
            'updated_at',
        ]

    def validate_mpesa_receipt_number(self, value):
        value = value.strip().upper()

        if not value:
            raise serializers.ValidationError(
                'Enter your M-Pesa transaction code.'
            )

        if len(value) > 50:
            raise serializers.ValidationError(
                'Transaction code is too long.'
            )

        return value
