from rest_framework import viewsets
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import BasePermission, SAFE_METHODS

from .models import Service, Project, Employee, Client, Review

from .serializers import (
    ServiceSerializer,
    ProjectSerializer,
    EmployeeSerializer,
    ClientSerializer,
    ReviewSerializer,
)


class IsAdminOrReadOnly(BasePermission):
    """
    Просмотр доступен всем.
    Изменение данных доступно только администраторам.
    """

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True

        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )


class ApiPagination(PageNumberPagination):
    page_size = 24


class ServiceViewSet(viewsets.ModelViewSet):
    queryset = Service.objects.all().order_by('id')
    serializer_class = ServiceSerializer
    pagination_class = ApiPagination
    permission_classes = [IsAdminOrReadOnly]
    search_fields = ['title', 'description']


class ProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.all()
    serializer_class = ProjectSerializer
    pagination_class = ApiPagination
    search_fields = ['title', 'description', 'service__title']


class EmployeeViewSet(viewsets.ModelViewSet):
    queryset = Employee.objects.all()
    serializer_class = EmployeeSerializer
    pagination_class = ApiPagination
    permission_classes = [IsAdminOrReadOnly]
    search_fields = [
        'first_name',
        'last_name',
        'position',
        'email',
    ]


class ClientViewSet(viewsets.ModelViewSet):
    queryset = Client.objects.all()
    serializer_class = ClientSerializer
    pagination_class = ApiPagination
    search_fields = [
        'company_name',
        'contact_name',
        'email',
        'phone',
    ]


class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer
    pagination_class = ApiPagination
    search_fields = [
        'text',
        'client__company_name',
        'client__contact_name',
    ]