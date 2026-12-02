from django.shortcuts import render, redirect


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


def contact_country(request, country):
    countries = {
        'france': {
            'title': 'Франция',
            'city': 'Париж',
            'address': 'Центральный офис, Париж',
            'phone': '+33 1 00 00 00 00',
            'email': 'france@mycompany.example',
        },

        'ukraine': {
            'title': 'Украина',
            'city': 'Киев',
            'address': 'Центральный офис, Киев',
            'phone': '+380 00 000 00 00',
            'email': 'ukraine@mycompany.example',
        },

        'austria': {
            'title': 'Австрия',
            'city': 'Вена',
            'address': 'Центральный офис, Вена',
            'phone': '+43 1 000 00 00',
            'email': 'austria@mycompany.example',
        },
    }

    information = countries.get(country.lower())

    if information is None:
        return redirect('contacts')

    return render(request, 'contact_country.html', {
        'country': information
    })

def unknown_section(request, unknown_path):
    return redirect('home')