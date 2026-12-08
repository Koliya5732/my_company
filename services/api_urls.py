from rest_framework.routers import DefaultRouter

from .api_views import (
    ServiceViewSet,
    ProjectViewSet,
    EmployeeViewSet,
    ClientViewSet,
    ReviewViewSet,
)

router = DefaultRouter()

router.register('services', ServiceViewSet, basename='service')
router.register('projects', ProjectViewSet, basename='project')
router.register('employees', EmployeeViewSet, basename='employee')
router.register('clients', ClientViewSet, basename='client')
router.register('reviews', ReviewViewSet, basename='review')

urlpatterns = router.urls