from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Subject, Task, FocusSession


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password']

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password']
        )
        return user


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']


class SubjectSerializer(serializers.ModelSerializer):
    task_count = serializers.SerializerMethodField()

    class Meta:
        model = Subject
        fields = ['id', 'name', 'color', 'description', 'task_count', 'created_at']
        read_only_fields = ['id', 'created_at']

    def get_task_count(self, obj):
        return obj.tasks.count()


class TaskSerializer(serializers.ModelSerializer):
    subject_name = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = ['id', 'subject', 'subject_name', 'title', 'description',
                  'priority', 'due_date', 'completed', 'completed_at', 'created_at']
        read_only_fields = ['id', 'created_at', 'completed_at']

    def get_subject_name(self, obj):
        return obj.subject.name if obj.subject else None


class FocusSessionSerializer(serializers.ModelSerializer):
    task_title = serializers.SerializerMethodField()

    class Meta:
        model = FocusSession
        fields = ['id', 'task', 'task_title', 'duration', 'completed_at']
        read_only_fields = ['id', 'completed_at']

    def get_task_title(self, obj):
        return obj.task.title if obj.task else None
