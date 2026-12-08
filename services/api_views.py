from rest_framework import viewsets
from rest_framework.permissions import IsAdminUser

from .models import Service, Project, Employee, Client, Review
from .serializers import (
    ServiceSerializer,
    ProjectSerializer,
    EmployeeSerializer,
    ClientSerializer,
    ReviewSerializer,
)
from .permissions import PublicReadAdminWrite


class ServiceViewSet(viewsets.ModelViewSet):
    serializer_class = ServiceSerializer
    permission_classes = [PublicReadAdminWrite]

    def get_queryset(self):
        queryset = Service.objects.all()

        if not (self.request.user.is_authenticated and self.request.user.is_staff):
            queryset = queryset.filter(is_active=True)

        return queryset


class ProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.all()
    serializer_class = ProjectSerializer
    permission_classes = [PublicReadAdminWrite]


class EmployeeViewSet(viewsets.ModelViewSet):
    serializer_class = EmployeeSerializer
    permission_classes = [PublicReadAdminWrite]

    def get_queryset(self):
        queryset = Employee.objects.all()

        if not (self.request.user.is_authenticated and self.request.user.is_staff):
            queryset = queryset.filter(is_active=True)

        return queryset


class ClientViewSet(viewsets.ModelViewSet):
    queryset = Client.objects.all()
    serializer_class = ClientSerializer
    permission_classes = [IsAdminUser]


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = [PublicReadAdminWrite]

    def get_queryset(self):
        queryset = Review.objects.all()

        if not (self.request.user.is_authenticated and self.request.user.is_staff):
            queryset = queryset.filter(is_published=True)

        return queryset