from django.contrib import admin
from django.urls import path, include
from main import views as main_views

urlpatterns = [
    path('admin/', admin.site.urls),

    # Второе приложение
    path('services/', include('services.urls')),

    # Основное приложение
    path('', include('main.urls')),

    # Перенаправление неизвестных адресов
    path('<path:unknown_path>', main_views.unknown_section,
         name='unknown-section'),
]