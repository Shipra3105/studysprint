from django.contrib.auth.models import User
from django.utils import timezone
from django.db.models import Sum, Count, Q
from django.db.models.functions import TruncDate
from rest_framework import generics, status, filters
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from datetime import timedelta, date
from .models import Subject, Task, FocusSession
from .serializers import (
    RegisterSerializer, UserSerializer,
    SubjectSerializer, TaskSerializer, FocusSessionSerializer
)


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me_view(request):
    return Response(UserSerializer(request.user).data)


class SubjectListCreateView(generics.ListCreateAPIView):
    serializer_class = SubjectSerializer

    def get_queryset(self):
        return Subject.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class SubjectDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = SubjectSerializer

    def get_queryset(self):
        return Subject.objects.filter(user=self.request.user)


class TaskListCreateView(generics.ListCreateAPIView):
    serializer_class = TaskSerializer

    def get_queryset(self):
        qs = Task.objects.filter(user=self.request.user)
        subject = self.request.query_params.get('subject')
        priority = self.request.query_params.get('priority')
        completed = self.request.query_params.get('completed')
        due_date = self.request.query_params.get('due_date')

        if subject:
            qs = qs.filter(subject_id=subject)
        if priority:
            qs = qs.filter(priority=priority)
        if completed is not None:
            qs = qs.filter(completed=completed.lower() == 'true')
        if due_date:
            qs = qs.filter(due_date=due_date)
        return qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class TaskDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TaskSerializer

    def get_queryset(self):
        return Task.objects.filter(user=self.request.user)

    def partial_update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        instance = self.get_object()
        # Auto-set completed_at
        if 'completed' in request.data and request.data['completed'] and not instance.completed:
            instance.completed_at = timezone.now()
            instance.save(update_fields=['completed_at'])
        elif 'completed' in request.data and not request.data['completed']:
            instance.completed_at = None
            instance.save(update_fields=['completed_at'])
        return self.update(request, *args, **kwargs)


class FocusSessionListCreateView(generics.ListCreateAPIView):
    serializer_class = FocusSessionSerializer

    def get_queryset(self):
        return FocusSession.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    user = request.user
    today = date.today()
    week_ago = today - timedelta(days=6)

    total_focus = FocusSession.objects.filter(user=user).aggregate(
        total=Sum('duration'))['total'] or 0
    completed_tasks = Task.objects.filter(user=user, completed=True).count()
    total_tasks = Task.objects.filter(user=user).count()

    recent_sessions = FocusSession.objects.filter(user=user).order_by('-completed_at')[:5]
    recent_sessions_data = FocusSessionSerializer(recent_sessions, many=True).data

    # Daily focus for the past 7 days
    daily_data = []
    for i in range(6, -1, -1):
        d = today - timedelta(days=i)
        day_total = FocusSession.objects.filter(
            user=user,
            completed_at__date=d
        ).aggregate(total=Sum('duration'))['total'] or 0
        daily_data.append({
            'date': d.strftime('%a'),
            'minutes': round(day_total / 60, 1)
        })

    today_focus = FocusSession.objects.filter(
        user=user, completed_at__date=today
    ).aggregate(total=Sum('duration'))['total'] or 0

    return Response({
        'total_focus_seconds': total_focus,
        'completed_tasks': completed_tasks,
        'total_tasks': total_tasks,
        'today_focus_seconds': today_focus,
        'recent_sessions': recent_sessions_data,
        'weekly_data': daily_data,
    })
