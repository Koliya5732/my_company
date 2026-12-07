from django.urls import path
from . import views

urlpatterns = [
    # Основные страницы
    path('', views.home, name='home'),
    path('news/', views.news, name='news'),
    path('management/', views.management, name='management'),
    path('about/', views.about, name='about'),
    path('contacts/', views.contacts, name='contacts'),
    path('contact/', views.contacts, name='contact'),

    # Подразделы контактов
    path('contacts/<str:country>', views.contact_country, name='contact-country'),
    path('contacts/<str:country>/', views.contact_country, name='contact-country-slash'),

    # Catch-all
    path('news/<path:rest>', views.news, name='news-catchall'),
    path('management/<path:rest>', views.management, name='management-catchall'),
    path('about/<path:rest>', views.about, name='about-catchall'),
    path('contacts/<path:rest>', views.contacts, name='contacts-catchall'),
    path('contact/<path:rest>', views.contacts, name='contact-catchall'),
    path("practice/", views.practice_page, name="practice"),
]