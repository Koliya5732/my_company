from rest_framework.routers import DefaultRouter
from .api_views import (
    ServiceViewSet,
    ProjectViewSet,
    EmployeeViewSet,
    ClientViewSet,
    ReviewViewSet,
)

router = DefaultRouter()


urlpatterns = router.urls