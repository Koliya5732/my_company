
from rest_framework.routers import DefaultRouter
from .api_views import (
    ServiceViewSet,
    ProjectViewSet,
    EmployeeViewSet,
    ClientViewSet,
    ReviewViewSet,
)

router = DefaultRouter()

router.register('services', ServiceViewSet)
router.register('projects', ProjectViewSet)
router.register('employees', EmployeeViewSet)
router.register('clients', ClientViewSet)
router.register('reviews', ReviewViewSet)

urlpatterns = router.urls
