from rest_framework import viewsets
from .models import Service, Project, Employee, Client, Review
from .serializers import (
    ServiceSerializer,
    ProjectSerializer,
    EmployeeSerializer,
    ClientSerializer,
    ReviewSerializer,
)


class ServiceViewSet(viewsets.ModelViewSet):
        queryset = Service.objects.all()


class ProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.all()
    serializer_class = ProjectSerializer


class EmployeeViewSet(viewsets.ModelViewSet):
        queryset = Employee.objects.all()


class ClientViewSet(viewsets.ModelViewSet):
    queryset = Client.objects.all()
    serializer_class = ClientSerializer


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
