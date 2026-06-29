from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.RegisterView.as_view(), name='register'),
    path('me/', views.me_view, name='me'),
    path('subjects/', views.SubjectListCreateView.as_view(), name='subjects'),
    path('subjects/<int:pk>/', views.SubjectDetailView.as_view(), name='subject-detail'),
    path('tasks/', views.TaskListCreateView.as_view(), name='tasks'),
    path('tasks/<int:pk>/', views.TaskDetailView.as_view(), name='task-detail'),
    path('sessions/', views.FocusSessionListCreateView.as_view(), name='sessions'),
    path('dashboard/', views.dashboard_stats, name='dashboard'),
]
