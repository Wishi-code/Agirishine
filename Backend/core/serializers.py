
from rest_framework import serializers
from django.contrib.auth.models import User

from .models import Produce, UserProfile, Notification


class ProduceSerializer(serializers.ModelSerializer):
    farmer_username = serializers.CharField(
        source='farmer.username',
        read_only=True
    )

    class Meta:
        model = Produce
        fields = '__all__'
        read_only_fields = ['farmer']


class RegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    role = serializers.ChoiceField(
        choices=UserProfile.ROLE_CHOICES,
        write_only=True
    )

    phone = serializers.CharField(
        required=False,
        allow_blank=True,
        write_only=True
    )

    location = serializers.CharField(
        required=False,
        allow_blank=True,
        write_only=True
    )

    mpesa_number = serializers.CharField(
        required=False,
        allow_blank=True,
        write_only=True
    )

    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'password',
            'role',
            'phone',
            'location',
            'mpesa_number'
        ]

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError(
                'This username is already taken.'
            )
        return value

    def create(self, validated_data):
        role = validated_data.pop('role')
        phone = validated_data.pop('phone', '')
        location = validated_data.pop('location', '')
        mpesa_number = validated_data.pop('mpesa_number', '')
        password = validated_data.pop('password')

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        UserProfile.objects.create(
            user=user,
            role=role,
            phone=phone,
            location=location,
            mpesa_number=mpesa_number if role == 'Farmer' else ''
        )

        return user


class UserProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    email = serializers.EmailField(
        source='user.email',
        read_only=True
    )

    class Meta:
        model = UserProfile
        fields = [
            'username',
            'email',
            'role',
            'phone',
            'location',
            'mpesa_number'
        ]

        read_only_fields = [
            'username',
            'email',
            'role'
        ]

    def validate_mpesa_number(self, value):
        value = value.strip()

        if value and not value.replace('+', '').isdigit():
            raise serializers.ValidationError(
                'Enter a valid M-Pesa phone number.'
            )

        return value


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = [
            'id',
            'order',
            'title',
            'message',
            'is_read',
            'created_at'
        ]

        read_only_fields = fields
