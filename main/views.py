from django.shortcuts import render


def home(request):
    return render(request, 'home.html')


def news(request):
    return render(request, 'news.html')


def management(request):
    return render(request, 'management.html')


def about(request):
    return render(request, 'about.html')


def contacts(request):
    return render(request, 'contacts.html')