from django.shortcuts import render


def service_list(request):
    services = [
        {
            'title': 'Бизнес-консультации',
            'description': 'Помогаем компаниям находить решения и развивать бизнес.',
            'image': 'https://images.unsplash.com/photo-1556761175-b413da4baf72?w=800',
            'features': [
                'Анализ деятельности',
                'Планирование развития',
                'Работа с клиентами'
            ]
        },
        {
            'title': 'Разработка проектов',
            'description': 'Создаём современные решения для развития организаций.',
            'image': 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800',
            'features': [
                'Разработка идей',
                'Создание проектов',
                'Техническая поддержка'
            ]
        },
        {
            'title': 'Поддержка клиентов',
            'description': 'Помогаем клиентам решать вопросы и получать необходимую информацию.',
            'image': 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=800',
            'features': [
                'Обратная связь',
                'Консультации',
                'Помощь клиентам'
            ]
        }
    ]

    return render(request, 'services/services.html', {
        'services': services
    })