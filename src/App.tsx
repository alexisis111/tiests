import { useState, useEffect, useRef } from 'react';
import { ShoppingCart, Plus, Minus, Trash2, Menu, X, Package, Star, ArrowRight, CreditCard, Shield, XCircle, Bot, Sparkles, HelpCircle, Zap, CheckCircle, Gift, TrendingUp, Clock, Truck, Wallet, Check, CreditCard as CardIcon, MapPin, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Define types
type Product = {
    id: number;
    name: string;
    price: number;
    quantity: number;
    image: string;
    rating: number;
    description: string;
    category: string;
    discount?: number;
};

type ChatMessage = {
    id: number;
    text: string;
    sender: 'assistant' | 'user';
    timestamp: Date;
    type?: 'info' | 'suggestion' | 'action' | 'cart_summary' | 'checkout' | 'success';
};

const App = () => {



    const [currentView, setCurrentView] = useState<'products' | 'cart'>('products');
    const [cartItems, setCartItems] = useState<Product[]>([
        {
            id: 1,
            name: 'Беспроводные наушники Premium',
            price: 129.99,
            quantity: 1,
            image: 'https://placehold.co/120x120/6366f1/ffffff?text=🎧',
            rating: 4.8,
            description: 'Шумоподавление, 30 часов работы',
            category: 'Аудио',
            discount: 15
        },
        {
            id: 2,
            name: 'Умные часы Pro',
            price: 199.99,
            quantity: 2,
            image: 'https://placehold.co/120x120/10b981/ffffff?text=⌚',
            rating: 4.9,
            description: 'Мониторинг здоровья, водонепроницаемость',
            category: 'Носимые устройства',
            discount: 10
        },
        {
            id: 3,
            name: 'Чехол для телефона',
            price: 24.99,
            quantity: 3,
            image: 'https://placehold.co/120x120/ef4444/ffffff?text=📱',
            rating: 4.5,
            description: 'Защита от ударов, антибликовое покрытие',
            category: 'Аксессуары'
        }
    ]);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [hoveredProduct, setHoveredProduct] = useState<number | null>(null);
    const [assistantOpen, setAssistantOpen] = useState(false);
    const [userMessage, setUserMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [showAssistantIcon, setShowAssistantIcon] = useState(false);
    const [hasAssistantBeenClosed, setHasAssistantBeenClosed] = useState(false);
    const [showCartSummary, setShowCartSummary] = useState(false);
    const [checkoutStep, setCheckoutStep] = useState<'cart' | 'shipping' | 'payment' | 'confirm'>('cart');

    // Refs для автопрокрутки
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);

    // Helper function to convert USD to RUB and round
    const usdToRub = (usd: number) => {
        if (typeof usd !== 'number' || isNaN(usd)) {
            console.error('Invalid price:', usd);
            return 0;
        }
        return Math.round(usd * 90);
    };
    const formatRub = (value: number) => {
        if (typeof value !== 'number' || isNaN(value)) {
            console.error('Invalid value for formatting:', value);
            return '0';
        }
        return value.toFixed(0);
    };

    // Calculate totals in RUB
    const calculateItemPrice = (item: Product) => {
        if (!item || typeof item.price !== 'number' || isNaN(item.price)) {
            console.error('Invalid item or price:', item);
            return 0;
        }

        const priceInRub = usdToRub(item.price);

        if (item.discount && typeof item.discount === 'number' && !isNaN(item.discount)) {
            return Math.round(priceInRub * (1 - item.discount / 100));
        }
        return priceInRub;
    };

    const calculateItemTotal = (item: Product) => {
        if (!item) return 0;
        return calculateItemPrice(item) * (item.quantity || 1);
    };

    const calculateOriginalItemTotal = (item: Product) => {
        if (!item || typeof item.price !== 'number' || isNaN(item.price)) {
            console.error('Invalid item or price:', item);
            return 0;
        }
        return usdToRub(item.price) * (item.quantity || 1);
    };

    const cartTotal = cartItems.reduce((total, item) => {
        if (!item || typeof item.quantity !== 'number' || isNaN(item.quantity)) {
            return total;
        }
        return total + calculateItemTotal(item);
    }, 0);
    const originalTotal = cartItems.reduce((total, item) => {
        if (!item || typeof item.quantity !== 'number' || isNaN(item.quantity)) {
            return total;
        }
        return total + calculateOriginalItemTotal(item);
    }, 0);
    const totalDiscount = originalTotal - cartTotal;
    const cartCount = cartItems.reduce((count, item) => {
        if (!item || typeof item.quantity !== 'number' || isNaN(item.quantity)) {
            return count;
        }
        return count + (item.quantity || 0);
    }, 0);

    // Cart functions
    const incrementQuantity = (id: number) => {
        setCartItems(prevItems =>
            prevItems.map(item =>
                item.id === id ? { ...item, quantity: item.quantity + 1 } : item
            )
        );
    };

    const decrementQuantity = (id: number) => {
        setCartItems(prevItems =>
            prevItems.map(item =>
                item.id === id && item.quantity > 1
                    ? { ...item, quantity: item.quantity - 1 }
                    : item
            )
        );
    };

    const removeItem = (id: number) => {
        setCartItems(prevItems => prevItems.filter(item => item.id !== id));
    };

    const clearCart = () => {
        setCartItems([]);
    };

    const checkout = () => {
        alert('Заказ успешно оформлен! Спасибо за покупку!');
        clearCart();
        setCurrentView('products');
    };

    // Function to handle checkout button click - opens assistant for order help
    const handleCheckoutClick = () => {
        // Show assistant with checkout help message
        const checkoutMessage: ChatMessage = {
            id: assistantMessages.length + 1,
            text: '🎉 Отлично! Выбираете оформление заказа!\n\nЯ могу помочь вам с быстрым оформлением:\n• Проверить состав заказа\n• Выбрать способ доставки\n• Выбрать способ оплаты\n• Применить промокод\n• Ответить на вопросы\n\nКакой способ доставки предпочитаете?',
            sender: 'assistant',
            timestamp: new Date(),
            type: 'checkout'
        };

        setAssistantMessages(prev => [...prev, checkoutMessage]);
        setAssistantOpen(true);
        setShowAssistantIcon(false);
    };

    // Mock products for the products page
    const mockProducts: Product[] = [
        {
            id: 4,
            name: 'Bluetooth Колонка',
            price: 89.99,
            quantity: 1,
            image: 'https://placehold.co/150x150/8b5cf6/ffffff?text=🔊',
            rating: 4.7,
            description: '360° звук, 24 часа работы',
            category: 'Аудио',
            discount: 20
        },
        {
            id: 5,
            name: 'Игровая мышь RGB',
            price: 59.99,
            quantity: 1,
            image: 'https://placehold.co/150x150/f97316/ffffff?text=🖱️',
            rating: 4.6,
            description: '16000 DPI, 8 программируемых кнопок',
            category: 'Гейминг'
        },
        {
            id: 6,
            name: 'Подставка для ноутбука',
            price: 39.99,
            quantity: 1,
            image: 'https://placehold.co/150x150/06b6d4/ffffff?text=💻',
            rating: 4.4,
            description: 'Алюминиевая, регулируемый угол',
            category: 'Аксессуары',
            discount: 5
        },
        {
            id: 7,
            name: 'Внешний SSD 1TB',
            price: 129.99,
            quantity: 1,
            image: 'https://placehold.co/150x150/84cc16/ffffff?text=💾',
            rating: 4.9,
            description: '1050MB/s скорость чтения',
            category: 'Хранение данных',
            discount: 12
        },
        {
            id: 8,
            name: 'Клавиатура механическая',
            price: 89.99,
            quantity: 1,
            image: 'https://placehold.co/150x150/ec4899/ffffff?text=⌨️',
            rating: 4.8,
            description: 'RGB подсветка, красные свитчи',
            category: 'Гейминг'
        },
        {
            id: 9,
            name: 'Пауэрбанк 20000mAh',
            price: 49.99,
            quantity: 1,
            image: 'https://placehold.co/150x150/14b8a6/ffffff?text=🔋',
            rating: 4.5,
            description: 'Быстрая зарядка 30W',
            category: 'Аксессуары',
            discount: 8
        }
    ];

    const addToCart = (product: Product) => {
        const existingItem = cartItems.find(item => item.id === product.id);
        if (existingItem) {
            incrementQuantity(product.id);
        } else {
            setCartItems(prev => [...prev, { ...product, quantity: 1 }]);
        }
    };

    const renderStars = (rating: number) => {
        return (
            <div className="flex items-center space-x-1">
                {[...Array(5)].map((_, i) => (
                    <Star
                        key={i}
                        className={`h-3 w-3 ${i < Math.floor(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-600'}`}
                    />
                ))}
                <span className="text-sm text-gray-400 ml-1">{rating}</span>
            </div>
        );
    };

    // Assistant functions
    const [assistantMessages, setAssistantMessages] = useState<ChatMessage[]>([]);
    const [isConfirmingOrder, setIsConfirmingOrder] = useState(false);
    const [orderPlaced, setOrderPlaced] = useState(false);

    useEffect(() => {
        // Определяем начальное сообщение в зависимости от страницы
        let initialMessage: ChatMessage;

        if (currentView === 'products') {
            initialMessage = {
                id: 1,
                text: cartItems.length > 0
                    ? 'Привет! Я София, ваш AI-помощник в TechStore. 👋\n\nЯ вижу, что у вас уже есть товары в корзине! Давайте я помогу вам:\n• Расскажу о ваших товарах\n• Помогу оформить заказ быстро\n• Посоветую дополнительные аксессуары\n• Расскажу об акциях и скидках\n\nЧем могу помочь?'
                    : 'Привет! Я София, ваш AI-помощник в TechStore. 👋\n\nЯ могу помочь вам выбрать товары, сравнить характеристики или ответить на вопросы о продуктах. Чем могу помочь?',
                sender: 'assistant',
                timestamp: new Date(),
                type: 'info'
            };
        } else if (currentView === 'cart') {
            initialMessage = {
                id: 1,
                text: cartItems.length > 0
                    ? 'Отлично! Вижу, что вы перешли в корзину! 🛒\n\nУ вас уже есть товары для оформления заказа. Я могу помочь:\n• Быстро оформить заказ в 1 клик\n• Проверить состав и стоимость\n• Настроить доставку\n• Выбрать способ оплаты\n• Ответить на вопросы\n\nГотовы к оформлению?'
                    : 'Кажется, ваша корзина пуста! 😔\n\nНо я могу помочь:\n• Подобрать интересные товары\n• Рассказать об акциях\n• Ответить на вопросы\n• Помочь с выбором\n\nХотите вернуться к товарам?',
                sender: 'assistant',
                timestamp: new Date(),
                type: cartItems.length > 0 ? 'checkout' : 'info'
            };
        }

        setAssistantMessages([initialMessage]);

        // Auto-show assistant after 1 second on both pages
        if (currentView === 'products' && cartItems.length > 0) {
            const timer = setTimeout(() => {
                setAssistantOpen(true);
            }, 1000);
            return () => clearTimeout(timer);
        } else if (currentView === 'products') {
            const timer = setTimeout(() => {
                setAssistantOpen(true);
            }, 2000);
            return () => clearTimeout(timer);
        } else if (currentView === 'cart' && cartItems.length > 0) {
            // On cart page with items, show assistant immediately
            const timer = setTimeout(() => {
                setAssistantOpen(true);
            }, 500);
            return () => clearTimeout(timer);
        } else if (currentView === 'cart') {
            // On empty cart, show after delay
            const timer = setTimeout(() => {
                setAssistantOpen(true);
            }, 1500);
            return () => clearTimeout(timer);
        } else {
            // Close assistant when switching to other views (though there are only products and cart)
            // This is a safeguard
            setAssistantOpen(false);
        }
    }, [currentView, cartItems.length]);

    // Управление показом иконки помощника
    useEffect(() => {
        if ((currentView === 'products' || currentView === 'cart') && hasAssistantBeenClosed && !assistantOpen) {
            const timer = setTimeout(() => {
                setShowAssistantIcon(true);
            }, 1000);
            return () => clearTimeout(timer);
        } else if (currentView !== 'products' && currentView !== 'cart') {
            // Hide assistant icon when not on products or cart page
            setShowAssistantIcon(false);
        }
    }, [hasAssistantBeenClosed, assistantOpen, currentView]);

    // Prevent background scrolling when assistant is open
    useEffect(() => {
        if (assistantOpen) {
            document.body.style.overflow = 'hidden';
            document.body.style.touchAction = 'none';
        } else {
            document.body.style.overflow = '';
            document.body.style.touchAction = '';
        }

        return () => {
            document.body.style.overflow = '';
            document.body.style.touchAction = '';
        };
    }, [assistantOpen]);

    // Cleanup assistant when component unmounts or when switching views
    useEffect(() => {
        return () => {
            setAssistantOpen(false);
        };
    }, []);

    const handleCloseAssistant = () => {
        setAssistantOpen(false);
        setHasAssistantBeenClosed(true);
    };

    const handleOpenAssistant = () => {
        setAssistantOpen(true);
        setShowAssistantIcon(false);
    };

    // Функция автопрокрутки
    const scrollToBottom = () => {
        // Check if the assistant is open and the ref exists before scrolling
        if (assistantOpen && messagesEndRef.current) {
            try {
                messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
            } catch (error) {
                // Ignore errors when element is not in the DOM
            }
        }
    };

    // Автопрокрутка при изменении сообщений или открытии чата
    useEffect(() => {
        if (assistantOpen) {
            setTimeout(() => {
                scrollToBottom();
            }, 100);
        }
    }, [assistantMessages, assistantOpen, isTyping, currentView]);

    // Функция для быстрого оформления заказа через помощника
    const handleQuickCheckout = () => {
        if (cartItems.length === 0) {
            const emptyCartMessage: ChatMessage = {
                id: assistantMessages.length + 1,
                text: "Ваша корзина пуста! 😔\n\nСначала добавьте товары в корзину, а затем я помогу с оформлением заказа.\n\nХотите перейти к выбору товаров?",
                sender: 'assistant',
                timestamp: new Date(),
                type: 'info'
            };

            setAssistantMessages(prev => [...prev, emptyCartMessage]);
            return;
        }

        setIsTyping(true);
        setCheckoutStep('shipping');

        setTimeout(() => {
            const shippingMessage: ChatMessage = {
                id: assistantMessages.length + 1,
                text: `🚚 **Шаг 1: Доставка**\n\nУ вас в корзине ${cartCount} ${cartCount % 10 === 1 && cartCount % 100 !== 11 ? 'товар' : (cartCount % 10 >= 2 && cartCount % 10 <= 4 && (cartCount % 100 < 10 || cartCount % 100 >= 20)) ? 'товара' : 'товаров'} на сумму ${formatRub(cartTotal)} ₽\n\nВыберите способ доставки:\n• Курьерская доставка (2-3 дня) - БЕСПЛАТНО\n• Самовывоз из пункта выдачи (1-2 дня)\n• Экспресс доставка (24 часа) - 500 ₽\n\nРекомендую курьерскую доставку - она бесплатная и удобная!`,
                sender: 'assistant',
                timestamp: new Date(),
                type: 'checkout'
            };

            setAssistantMessages(prev => [...prev, shippingMessage]);
            setIsTyping(false);

            setTimeout(() => {
                scrollToBottom();
            }, 100);
        }, 1000);
    };

    const handleSelectShipping = (shippingType: string) => {
        setIsTyping(true);
        setCheckoutStep('payment');

        setTimeout(() => {
            const paymentMessage: ChatMessage = {
                id: assistantMessages.length + 1,
                text: `💳 **Шаг 2: Оплата**\n\nВы выбрали: ${shippingType}\n\nВыберите способ оплаты:\n• Банковская карта (Visa/MasterCard/Mir)\n• Apple Pay / Google Pay\n• Рассрочка 0% на 6 месяцев\n• Оплата при получении\n\nРекомендую оплату картой - это быстро и безопасно!`,
                sender: 'assistant',
                timestamp: new Date(),
                type: 'checkout'
            };

            setAssistantMessages(prev => [...prev, paymentMessage]);
            setIsTyping(false);

            setTimeout(() => {
                scrollToBottom();
            }, 100);
        }, 1000);
    };

    const handleSelectPayment = (paymentType: string) => {
        setIsTyping(true);
        setCheckoutStep('confirm');

        setTimeout(() => {
            const confirmMessage: ChatMessage = {
                id: assistantMessages.length + 1,
                text: `✅ **Шаг 3: Подтверждение заказа**\n\n📦 **Детали заказа:**\n• Товаров: ${cartCount} шт.\n• Сумма: ${formatRub(cartTotal)} ₽\n• Скидка: ${formatRub(totalDiscount)} ₽\n• Доставка: Бесплатно\n• Оплата: ${paymentType}\n\n💎 **Ваша экономия:** ${formatRub(totalDiscount)} ₽\n\n🚀 **Итог к оплате:** ${formatRub(cartTotal)} ₽\n\nГотовы подтвердить заказ?`,
                sender: 'assistant',
                timestamp: new Date(),
                type: 'checkout'
            };

            setAssistantMessages(prev => [...prev, confirmMessage]);
            setIsTyping(false);

            setTimeout(() => {
                scrollToBottom();
            }, 100);
        }, 1000);
    };

    const handleConfirmOrder = () => {
        setIsConfirmingOrder(true);
        setIsTyping(true);

        // Show processing message
        const processingMessage: ChatMessage = {
            id: assistantMessages.length + 1,
            text: "🔄 **Обработка заказа...**\n\nПожалуйста, подождите, идет создание заказа.",
            sender: 'assistant',
            timestamp: new Date(),
            type: 'info'
        };
        setAssistantMessages(prev => [...prev, processingMessage]);

        setTimeout(() => {
            const successMessage: ChatMessage = {
                id: assistantMessages.length + 2,
                text: `🎉 **Заказ успешно оформлен!**\n\n✅ Ваш заказ №${Math.floor(100000 + Math.random() * 900000)} принят в обработку.\n\n📋 **Детали:**\n• Сумма: ${formatRub(cartTotal)} ₽\n• Доставка: 2-3 рабочих дня\n• Статус: В обработке\n\n📱 **Отслеживание:**\nВы получите SMS с номером отслеживания\n\n📧 **Подтверждение:**\nЧек отправлен на вашу почту\n\nСпасибо за покупку в TechStore! 💫`,
                sender: 'assistant',
                timestamp: new Date(),
                type: 'success'
            };

            setAssistantMessages(prev => [...prev, successMessage]);
            setIsTyping(false);
            setIsConfirmingOrder(false);
            setOrderPlaced(true); // Set order as placed

            // Reset orderPlaced after 3 seconds to return to normal state
            setTimeout(() => {
                setOrderPlaced(false);
            }, 3000);

            // Выполняем оформление заказа через 3 секунды
            setTimeout(() => {
                checkout();
            }, 3000);

            setTimeout(() => {
                scrollToBottom();
            }, 100);
        }, 3000);
    };

    // Функция для показа сводки по корзине
    const showCartSummaryFunc = () => {
        if (cartItems.length === 0) {
            const emptyMessage: ChatMessage = {
                id: assistantMessages.length + 1,
                text: "Ваша корзина пуста! 😔\n\nНо не расстраивайтесь, у нас много интересных товаров. Хотите, чтобы я помогла с выбором?",
                sender: 'assistant',
                timestamp: new Date(),
                type: 'info'
            };

            setAssistantMessages(prev => [...prev, emptyMessage]);
            return;
        }

        const summaryMessage: ChatMessage = {
            id: assistantMessages.length + 1,
            text: `🛒 **Детальная сводка по корзине:**\n\n${cartItems.map(item => `• **${item.name}**\n  Количество: ${item.quantity} шт.\n  Цена: ${formatRub(calculateItemPrice(item))} ₽/шт.\n  Сумма: ${formatRub(calculateItemTotal(item))} ₽${item.discount ? ` (скидка ${item.discount}%)` : ''}`).join('\n\n')}\n\n💰 **Финансовый итог:**\n• Стоимость товаров: ${formatRub(originalTotal)} ₽\n• Общая скидка: ${formatRub(totalDiscount)} ₽\n• Доставка: Бесплатно\n• **Итого к оплате: ${formatRub(cartTotal)} ₽**\n\nМогу помочь оформить заказ или изменить состав корзины!`,
            sender: 'assistant',
            timestamp: new Date(),
            type: 'cart_summary'
        };

        setAssistantMessages(prev => [...prev, summaryMessage]);
        setShowCartSummary(true);

        setTimeout(() => {
            scrollToBottom();
        }, 100);
    };

    // Функция для рекомендации товаров (на странице корзины)
    const recommendCartProducts = () => {
        if (cartItems.length === 0) {
            const emptyMessage: ChatMessage = {
                id: assistantMessages.length + 1,
                text: "Сначала добавьте товары в корзину, а я с радостью порекомендую дополнительные аксессуары! 😊",
                sender: 'assistant',
                timestamp: new Date(),
                type: 'info'
            };

            setAssistantMessages(prev => [...prev, emptyMessage]);
            return;
        }

        setIsTyping(true);

        setTimeout(() => {
            // Фильтруем товары, которых нет в корзине
            const availableProducts = mockProducts.filter(p => !cartItems.some(ci => ci.id === p.id));
            const recommendations = availableProducts.slice(0, 3);

            let response = "🎁 **Отличные дополнения к вашему заказу:**\n\n";

            recommendations.forEach(product => {
                const priceRub = usdToRub(product.price);
                const discountPrice = product.discount ? Math.round(priceRub * (1 - product.discount / 100)) : priceRub;

                response += `• **${product.name}** - ${formatRub(discountPrice)} ₽\n  ${product.description}\n  ⭐ ${product.rating}/5 | 📦 ${product.category}\n\n`;
            });

            response += "Эти товары идеально дополнят вашу покупку! Хотите добавить что-то из этого?";

            const recommendationMessage: ChatMessage = {
                id: assistantMessages.length + 1,
                text: response,
                sender: 'assistant',
                timestamp: new Date(),
                type: 'suggestion'
            };

            setAssistantMessages(prev => [...prev, recommendationMessage]);
            setIsTyping(false);

            setTimeout(() => {
                scrollToBottom();
            }, 100);
        }, 1500);
    };

    const handleSendMessage = () => {
        if (!userMessage.trim()) return;

        // Add user message
        const newUserMessage: ChatMessage = {
            id: assistantMessages.length + 1,
            text: userMessage,
            sender: 'user',
            timestamp: new Date()
        };

        setAssistantMessages(prev => [...prev, newUserMessage]);
        setUserMessage('');
        setIsTyping(true);

        // Автопрокрутка после отправки сообщения
        setTimeout(() => {
            scrollToBottom();
        }, 50);

        // Simulate AI thinking and response
        setTimeout(() => {
            let response = "";
            const lowerMessage = userMessage.toLowerCase();

            if (currentView === 'cart') {
                // Ответы для страницы корзины
                if (lowerMessage.includes('оформить') || lowerMessage.includes('купить') || lowerMessage.includes('заказ')) {
                    response = "Отлично! Давайте оформим ваш заказ. У вас в корзине отличный выбор товаров!\n\nЯ могу провести вас через процесс оформления:\n1. Выбор способа доставки\n2. Выбор способа оплаты\n3. Подтверждение заказа\n\nНачнем?";
                } else if (lowerMessage.includes('доставк') || lowerMessage.includes('когда прид')) {
                    response = "🚚 **Условия доставки для вашего заказа:**\n• Бесплатная доставка от 5000 ₽ (ваш заказ соответствует!)\n• Срок доставки: 2-3 рабочих дня\n• Самовывоз из 50+ пунктов выдачи\n• Курьерская доставка до двери\n• Экспресс доставка за 24 часа - 500 ₽\n\nДля вашего заказа рекомендую бесплатную курьерскую доставку!";
                } else if (lowerMessage.includes('оплат') || lowerMessage.includes('как заплатить')) {
                    response = "💳 **Доступные способы оплаты:**\n• Банковские карты (Visa/MasterCard/Mir)\n• Apple Pay / Google Pay\n• Рассрочка 0% на 6 месяцев\n• Оплата при получении (наличные/карта)\n• Яндекс.Деньги\n\nВсе платежи защищены SSL-шифрованием и соответствуют PCI DSS 🔒";
                } else if (lowerMessage.includes('скидк') || lowerMessage.includes('акци') || lowerMessage.includes('экономия')) {
                    response = `💰 **Ваша экономия:** ${formatRub(totalDiscount)} ₽!\n\nТекущие акции в вашей корзине:\n${cartItems.filter(item => item.discount).map(item => `• ${item.name} - скидка ${item.discount}% (экономия ${formatRub(usdToRub(item.price) * item.discount! / 100 * item.quantity)} ₽)`).join('\n')}\n\n🎁 **Дополнительно:** При заказе от 15000 ₽ - подарок: Powerbank 10000mAh!`;
                } else if (lowerMessage.includes('итог') || lowerMessage.includes('сумм') || lowerMessage.includes('сколько стоит')) {
                    response = `💰 **Финансовый итог:**\n\n• Стоимость товаров: ${formatRub(originalTotal)} ₽\n• Общая скидка: ${formatRub(totalDiscount)} ₽\n• Доставка: Бесплатно\n• **Итого к оплате: ${formatRub(cartTotal)} ₽**\n\n${cartTotal >= 15000 ? '🎉 Поздравляю! Вы получаете подарок: Powerbank 10000mAh!' : 'До подарка осталось всего ' + formatRub(15000 - cartTotal) + ' ₽!'}`;
                } else if (lowerMessage.includes('удали') || lowerMessage.includes('убрать')) {
                    response = "Чтобы удалить товар из корзины, просто нажмите на иконку 🗑️ рядом с товаром или скажите мне, какой товар хотите убрать, и я помогу!";
                } else if (lowerMessage.includes('добави') && lowerMessage.includes('корзин')) {
                    response = "Хотите добавить товары к заказу? Я могу порекомендовать отличные дополнения или вы можете вернуться к каталогу товаров.\n\nКакой товар вас интересует?";
                } else if (lowerMessage.includes('привет') || lowerMessage.includes('здравств')) {
                    response = `Привет! Рада видеть вас на странице корзины! 🛒\n\nУ вас отличный выбор: ${cartCount} ${cartCount % 10 === 1 && cartCount % 100 !== 11 ? 'товар' : (cartCount % 10 >= 2 && cartCount % 10 <= 4 && (cartCount % 100 < 10 || cartCount % 100 >= 20)) ? 'товара' : 'товаров'} на сумму ${formatRub(cartTotal)} ₽\n\nМогу помочь:\n• Быстро оформить заказ\n• Показать детальную сводку\n• Ответить на вопросы\n• Посоветовать доп. товары\n\nЧто вас интересует?`;
                } else {
                    response = "Как ваш AI-помощник на странице корзины, я могу помочь:\n\n🚀 **Быстрое оформление заказа:**\n• Проведу через все шаги\n• Помогу с доставкой и оплатой\n• Учту все скидки и акции\n\n📊 **Информация:**\n• Детальная сводка по корзине\n• Расчет стоимости\n• Условия доставки\n\n🎁 **Рекомендации:**\n• Дополнительные товары\n• Акции и подарки\n\nЧем могу помочь?";
                }
            } else {
                // Ответы для страницы товаров (оставлены из предыдущей версии)
                if (lowerMessage.includes('оформить') || lowerMessage.includes('купить') || lowerMessage.includes('заказ')) {
                    response = "Отлично! Я вижу, что у вас в корзине уже есть товары. Могу помочь оформить заказ быстро и удобно.\n\nВыберите действие:\n• Быстрое оформление заказа\n• Показать детали корзины\n• Добавить рекомендации\n• Изменить состав корзины";
                } else if (lowerMessage.includes('корзин') || lowerMessage.includes('что в корзин')) {
                    response = `В вашей корзине сейчас ${cartCount} ${cartCount % 10 === 1 && cartCount % 100 !== 11 ? 'товар' : (cartCount % 10 >= 2 && cartCount % 10 <= 4 && (cartCount % 100 < 10 || cartCount % 100 >= 20)) ? 'товара' : 'товаров'} на сумму ${formatRub(cartTotal)} ₽.\n\nСостав корзины:\n${cartItems.map(item => `• ${item.name} - ${item.quantity} шт.`).join('\n')}\n\nХотите оформить заказ или посмотреть подробную информацию?`;
                } else if (lowerMessage.includes('скидк') || lowerMessage.includes('акци') || lowerMessage.includes('экономия')) {
                    response = `💰 **Ваша экономия:** ${formatRub(totalDiscount)} ₽!\n\nТекущие акции:\n${cartItems.filter(item => item.discount).map(item => `• ${item.name} - скидка ${item.discount}% (экономия ${formatRub(usdToRub(item.price) * item.discount! / 100 * item.quantity)} ₽)`).join('\n')}\n\nТакже рекомендую обратить внимание на другие товары со скидками!`;
                } else if (lowerMessage.includes('доставк') || lowerMessage.includes('когда прид')) {
                    response = "🚚 **Условия доставки:**\n• Бесплатная доставка от 5000 ₽\n• Срок доставки: 2-3 рабочих дня\n• Самовывоз из пунктов выдачи\n• Курьерская доставка до двери\n\nДля вашего заказа доставка БЕСПЛАТНАЯ! 🎉";
                } else if (lowerMessage.includes('оплат') || lowerMessage.includes('как заплатить')) {
                    response = "💳 **Способы оплаты:**\n• Банковские карты (Visa/MasterCard/Mir)\n• Apple Pay / Google Pay\n• Рассрочка 0% на 6 месяцев\n• Оплата при получении\n\nВсе платежи защищены SSL-шифрованием 🔒";
                } else if (lowerMessage.includes('рекоменд') || lowerMessage.includes('посоветуй')) {
                    const availableProducts = mockProducts.filter(p => !cartItems.some(ci => ci.id === p.id));
                    const recommendations = availableProducts.slice(0, 3);

                    response = "На основе ваших покупок рекомендую:\n\n";
                    recommendations.forEach(product => {
                        const priceRub = usdToRub(product.price);
                        const discountPrice = product.discount ? Math.round(priceRub * (1 - product.discount / 100)) : priceRub;

                        response += `🎁 **${product.name}** - ${formatRub(discountPrice)} ₽\n   ${product.description}\n   ⭐ ${product.rating}/5 | 📦 ${product.category}\n\n`;
                    });
                    response += "Хотите добавить что-то из этого в корзину?";
                } else if (lowerMessage.includes('итог') || lowerMessage.includes('сумм') || lowerMessage.includes('сколько стоит')) {
                    response = `💰 **Итоговая сумма:** ${formatRub(cartTotal)} ₽\n\nДетали:\n• Стоимость товаров: ${formatRub(originalTotal)} ₽\n• Скидка: ${formatRub(totalDiscount)} ₽\n• Доставка: Бесплатно\n• Итого к оплате: ${formatRub(cartTotal)} ₽\n\nГотовы оформить заказ?`;
                } else if (lowerMessage.includes('привет') || lowerMessage.includes('здравств')) {
                    response = `Привет! Рада видеть вас снова! 👋\n\nЯ вижу, что у вас в корзине уже ${cartCount} ${cartCount % 10 === 1 && cartCount % 100 !== 11 ? 'товар' : (cartCount % 10 >= 2 && cartCount % 10 <= 4 && (cartCount % 100 < 10 || cartCount % 100 >= 20)) ? 'товара' : 'товаров'} на сумму ${formatRub(cartTotal)} ₽.\n\nМогу помочь:\n• Быстро оформить заказ\n• Показать детали корзины\n• Посоветовать доп. товары\n• Ответить на вопросы\n\nЧто вас интересует?`;
                } else if (lowerMessage.includes('удали') || lowerMessage.includes('убрать')) {
                    response = "Чтобы удалить товар из корзины, просто нажмите на иконку 🗑️ рядом с товаром на странице корзины или скажите мне, какой товар хотите убрать, и я помогу!";
                } else if (lowerMessage.includes('добави') && lowerMessage.includes('корзин')) {
                    response = "Чтобы добавить товар в корзину, просто нажмите кнопку 'Добавить' на карточке товара или скажите мне, какой товар вас интересует, и я помогу с выбором!";
                } else {
                    response = "Благодарю за вопрос! Как ваш AI-помощник TechStore, я вижу вашу корзину и могу помочь:\n\n🎯 **Быстрые действия:**\n• Оформить заказ одним кликом\n• Показать сводку по корзине\n• Посоветовать дополнительные товары\n• Ответить на вопросы о доставке и оплате\n\nЧто вас интересует?";
                }
            }

            const assistantMessage: ChatMessage = {
                id: assistantMessages.length + 2,
                text: response,
                sender: 'assistant',
                timestamp: new Date(),
                type: 'info'
            };

            setAssistantMessages(prev => [...prev, assistantMessage]);
            setIsTyping(false);

            // Автопрокрутка после ответа AI
            setTimeout(() => {
                scrollToBottom();
            }, 100);
        }, 1500);
    };

    const handleQuickAction = (action: string) => {
        if (currentView === 'cart') {
            // Быстрые действия для страницы корзины
            switch (action) {
                case "checkout":
                    handleQuickCheckout();
                    return;
                case "summary":
                    showCartSummaryFunc();
                    return;
                case "recommend":
                    recommendCartProducts();
                    return;
                case "shipping":
                    handleSelectShipping("Курьерская доставка (бесплатно)");
                    return;
                case "payment":
                    handleSelectPayment("Банковская карта");
                    return;
                case "confirm":
                    handleConfirmOrder();
                    return;
                case "back_to_products":
                    setCurrentView('products');
                    return;
                default:
                    setUserMessage("Помогите оформить заказ");
            }
        } else {
            // Быстрые действия для страницы товаров
            switch (action) {
                case "checkout":
                    handleQuickCheckout();
                    return;
                case "summary":
                    showCartSummaryFunc();
                    return;
                case "recommend":
                    recommendCartProducts();
                    return;
                case "help":
                    setUserMessage("Помогите оформить заказ");
                    break;
                default:
                    setUserMessage("Помогите с покупкой");
            }
        }

        // Автопрокрутка при выборе быстрого действия
        setTimeout(() => {
            scrollToBottom();
        }, 50);
    };

    const handleAddRecommendation = (productId: number) => {
        const product = mockProducts.find(p => p.id === productId);
        if (product) {
            addToCart(product);

            // Recalculate values after adding to cart
            const newCartItems = [...cartItems, {...product, quantity: 1}];
            const newCartCount = newCartItems.reduce((count, item) => count + (item.quantity || 0), 0);
            const itemPrice = calculateItemPrice(product);
            const newCartTotal = cartTotal + itemPrice;

            const addedMessage: ChatMessage = {
                id: assistantMessages.length + 1,
                text: `✅ Товар "${product.name}" добавлен в корзину!\n\nТеперь у вас ${newCartCount} ${newCartCount % 10 === 1 && newCartCount % 100 !== 11 ? 'товар' : (newCartCount % 10 >= 2 && newCartCount % 10 <= 4 && (newCartCount % 100 < 10 || newCartCount % 100 >= 20)) ? 'товара' : 'товаров'} на сумму ${formatRub(newCartTotal)} ₽.\n\nПродолжим оформление заказа?`,
                sender: 'assistant',
                timestamp: new Date(),
                type: 'action'
            };

            setAssistantMessages(prev => [...prev, addedMessage]);

            setTimeout(() => {
                scrollToBottom();
            }, 100);
        }
    };

    // Функция для получения действий в зависимости от текущего шага оформления
    const getCheckoutActions = () => {
        switch (checkoutStep) {
            case 'shipping':
                return [
                    { id: 'courier', label: '🚚 Курьерская (бесплатно)', desc: '2-3 дня' },
                    { id: 'pickup', label: '🏪 Самовывоз', desc: '1-2 дня' },
                    { id: 'express', label: '⚡ Экспресс', desc: '24 часа, 500 ₽' }
                ];
            case 'payment':
                return [
                    { id: 'card', label: '💳 Банковская карта', desc: 'Visa/MasterCard/Mir' },
                    { id: 'mobile', label: '📱 Apple/Google Pay', desc: 'Мобильные платежи' },
                    { id: 'installment', label: '🔄 Рассрочка 0%', desc: '6 месяцев' },
                    { id: 'cash', label: '💰 При получении', desc: 'Наличные или карта' }
                ];
            case 'confirm':
                return [
                    { id: 'confirm', label: '✅ Подтвердить заказ', desc: `Оплатить ${formatRub(cartTotal)} ₽` },
                    { id: 'edit', label: '✏️ Изменить заказ', desc: 'Вернуться к корзине' }
                ];
            default:
                return [];
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-gray-950 text-gray-100 overflow-x-hidden">
            {/* Animated Background Elements */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
            </div>

            {/* Navbar */}
            <nav className="fixed top-0 left-0 right-0 bg-gray-900/90 backdrop-blur-xl py-4 px-6 flex justify-between items-center z-50 border-b border-gray-800 shadow-2xl">
                <motion.div
                    className="flex items-center space-x-3"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <div className="relative">
                        <ShoppingCart className="h-8 w-8 text-blue-400" />
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full animate-ping"></div>
                    </div>
                    <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            TechStore
          </span>
                </motion.div>

                {/* Desktop Navigation */}
                <div className="hidden md:flex space-x-8">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setCurrentView('products')}
                        className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-300 ${currentView === 'products'
                            ? 'bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg shadow-blue-500/25'
                            : 'bg-gray-800/50 hover:bg-gray-800/80 hover:shadow-lg'}`}
                    >
                        <Package className="h-5 w-5" />
                        <span className="font-medium">Товары</span>
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setCurrentView('cart')}
                        className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-300 relative ${currentView === 'cart'
                            ? 'bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg shadow-blue-500/25'
                            : 'bg-gray-800/50 hover:bg-gray-800/80 hover:shadow-lg'}`}
                    >
                        <ShoppingCart className="h-5 w-5" />
                        <span className="font-medium">Корзина</span>
                        {cartCount > 0 && (
                            <motion.span
                                className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center shadow-lg"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", stiffness: 200 }}
                            >
                                {cartCount}
                            </motion.span>
                        )}
                    </motion.button>
                </div>

                {/* Mobile menu button */}
                <motion.button
                    whileTap={{ scale: 0.95 }}
                    className="md:hidden text-gray-300 bg-gray-800/50 p-2 rounded-lg"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                    {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </motion.button>
            </nav>

            {/* Persistent Cart Bar - Visible when cart has items and mobile menu is closed */}


            {/* Mobile Navigation */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        className="md:hidden bg-gray-900/95 backdrop-blur-xl shadow-2xl absolute left-0 right-0 z-40 border-b border-gray-800"
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                    >
                        <div className="py-4 px-6 flex flex-col space-y-3">
                            <motion.button
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                    setCurrentView('products');
                                    setMobileMenuOpen(false);
                                }}
                                className={`flex items-center space-x-3 px-4 py-3 rounded-lg ${currentView === 'products'
                                    ? 'bg-gradient-to-r from-blue-600 to-purple-600'
                                    : 'bg-gray-800/50 hover:bg-gray-800'}`}
                            >
                                <Package className="h-5 w-5" />
                                <span className="font-medium">Товары</span>
                            </motion.button>

                            <motion.button
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                    setCurrentView('cart');
                                    setMobileMenuOpen(false);
                                }}
                                className={`flex items-center space-x-3 px-4 py-3 rounded-lg relative ${currentView === 'cart'
                                    ? 'bg-gradient-to-r from-blue-600 to-purple-600'
                                    : 'bg-gray-800/50 hover:bg-gray-800'}`}
                            >
                                <ShoppingCart className="h-5 w-5" />
                                <span className="font-medium">Корзина</span>
                                {cartCount > 0 && (
                                    <span className="absolute right-4 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center">
                    {cartCount}
                  </span>
                                )}
                            </motion.button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <main className="relative container mx-auto px-4 py-8 z-10 pt-20">
                {/* Products View */}
                {currentView === 'products' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="space-y-12"
                    >
                        <div className="text-center space-y-4">
                            <motion.h1
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-4xl md:text-5xl font-bold text-white mb-2"
                            >
                                Наши <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Товары</span>
                            </motion.h1>
                            <p className="text-gray-400 max-w-2xl mx-auto">
                                Откройте для себя премиальные гаджеты и аксессуары по лучшим ценам
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                            {mockProducts.map((product, index) => {
                                const productPriceRub = usdToRub(product.price);
                                const discountPriceRub = product.discount ?
                                    Math.round(productPriceRub * (1 - product.discount / 100)) :
                                    productPriceRub;
                                const savingRub = product.discount ?
                                    Math.round(productPriceRub * product.discount / 100) :
                                    0;

                                return (
                                    <motion.div
                                        key={product.id}
                                        initial={{ opacity: 0, y: 30 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.3, delay: index * 0.1 }}
                                        className="group"
                                        onMouseEnter={() => setHoveredProduct(product.id)}
                                        onMouseLeave={() => setHoveredProduct(null)}
                                    >
                                        <div className="relative bg-gray-900/60 backdrop-blur-sm rounded-2xl shadow-2xl overflow-hidden border border-gray-800 hover:border-blue-500/30 transition-all duration-500 h-full">
                                            {/* Discount Badge */}
                                            {product.discount && (
                                                <div className="absolute top-4 left-4 z-10">
                                                    <div className="bg-gradient-to-r from-red-500 to-pink-600 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                                                        -{product.discount}%
                                                    </div>
                                                </div>
                                            )}

                                            {/* Product Image */}
                                            <div className="relative h-48 bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center p-8">
                                                <motion.div
                                                    animate={{
                                                        scale: hoveredProduct === product.id ? 1.1 : 1,
                                                        rotate: hoveredProduct === product.id ? 5 : 0
                                                    }}
                                                    transition={{ type: "spring", stiffness: 300 }}
                                                    className="text-6xl"
                                                >
                                                    {product.image.includes('text=') ?
                                                        <img src={product.image} alt={product.name} className="w-24 h-24 object-contain" /> :
                                                        product.image}
                                                </motion.div>
                                            </div>

                                            {/* Product Info */}
                                            <div className="p-6 space-y-4">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <span className="text-sm text-blue-400 font-medium">{product.category}</span>
                                                        <h3 className="text-lg font-bold text-white mt-1">{product.name}</h3>
                                                    </div>
                                                    {renderStars(product.rating)}
                                                </div>

                                                <p className="text-gray-400 text-sm">{product.description}</p>

                                                <div className="flex items-center justify-between pt-4">
                                                    <div className="space-y-1">
                                                        {product.discount ? (
                                                            <>
                                                                <div className="text-2xl font-bold text-white">
                                                                    {formatRub(discountPriceRub)} ₽
                                                                </div>
                                                                <div className="flex items-center space-x-2">
                                  <span className="text-gray-400 line-through text-sm">
                                    {formatRub(productPriceRub)} ₽
                                  </span>
                                                                    <span className="text-green-400 text-sm font-medium">
                                    Экономия {formatRub(savingRub)} ₽
                                  </span>
                                                                </div>
                                                            </>
                                                        ) : (
                                                            <div className="text-2xl font-bold text-white">
                                                                {formatRub(productPriceRub)} ₽
                                                            </div>
                                                        )}
                                                    </div>

                                                    {cartItems.find(item => item.id === product.id) ? (
                                                        <div className="flex items-center space-x-3 bg-gray-800/60 rounded-xl p-2">
                                                            <motion.button
                                                                whileHover={{ scale: 1.1 }}
                                                                whileTap={{ scale: 0.9 }}
                                                                className="w-8 h-8 rounded-full bg-gray-700 hover:bg-gray-600 flex items-center justify-center transition-colors"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    decrementQuantity(product.id);
                                                                }}
                                                            >
                                                                <Minus className="h-3 w-3 text-gray-300" />
                                                            </motion.button>

                                                            <span className="text-lg font-bold text-white min-w-[2rem] text-center">
                                {cartItems.find(item => item.id === product.id)?.quantity || 0}
                              </span>

                                                            <motion.button
                                                                whileHover={{ scale: 1.1 }}
                                                                whileTap={{ scale: 0.9 }}
                                                                className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 flex items-center justify-center transition-all"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    incrementQuantity(product.id);
                                                                }}
                                                            >
                                                                <Plus className="h-3 w-3 text-white" />
                                                            </motion.button>

                                                            <motion.button
                                                                whileHover={{ scale: 1.1 }}
                                                                whileTap={{ scale: 0.9 }}
                                                                className="w-8 h-8 rounded-full bg-red-500/20 hover:bg-red-500/30 flex items-center justify-center transition-colors ml-2"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    removeItem(product.id);
                                                                }}
                                                            >
                                                                <Trash2 className="h-3 w-3 text-red-400" />
                                                            </motion.button>
                                                        </div>
                                                    ) : (
                                                        <motion.button
                                                            whileHover={{ scale: 1.05 }}
                                                            whileTap={{ scale: 0.95 }}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                addToCart(product);
                                                            }}
                                                            className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 px-6 rounded-lg font-medium transition-all duration-300 shadow-lg hover:shadow-xl hover:shadow-blue-500/25 group"
                                                        >
                              <span className="relative z-10 flex items-center space-x-2">
                                <ShoppingCart className="h-4 w-4" />
                                <span>Добавить</span>
                              </span>
                                                            <div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-purple-700 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                                                        </motion.button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </motion.div>
                )}

                {/* Cart View */}
                {currentView === 'cart' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="space-y-8"
                    >
                        <div className="text-center space-y-4">
                            <motion.h1
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-4xl md:text-5xl font-bold text-white mb-2"
                            >
                                Ваша <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Корзина</span>
                            </motion.h1>
                            <div className="flex items-center justify-center space-x-4">
                                <p className="text-gray-400">
                                    {cartCount} {cartCount % 10 === 1 && cartCount % 100 !== 11 ? 'товар' : (cartCount % 10 >= 2 && cartCount % 10 <= 4 && (cartCount % 100 < 10 || cartCount % 100 >= 20)) ? 'товара' : 'товаров'}
                                </p>
                                <div className="w-1 h-1 bg-gray-600 rounded-full"></div>
                                <p className="text-blue-400 font-medium">
                                    {formatRub(cartTotal)} ₽
                                </p>
                            </div>
                        </div>

                        {cartItems.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="text-center py-16"
                            >
                                <div className="relative inline-block mb-6">
                                    <ShoppingCart className="h-24 w-24 text-gray-700 mx-auto" />
                                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 blur-2xl rounded-full"></div>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-300 mb-2">Корзина пуста</h3>
                                <p className="text-gray-500 mb-8">Добавьте товары, чтобы начать покупки</p>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 px-8 rounded-lg font-medium transition-all duration-300 shadow-lg hover:shadow-xl"
                                    onClick={() => setCurrentView('products')}
                                >
                  <span className="flex items-center space-x-2">
                    <Package className="h-5 w-5" />
                    <span>Перейти к товарам</span>
                  </span>
                                </motion.button>
                            </motion.div>
                        ) : (
                            <div className="max-w-6xl mx-auto grid lg:grid-cols-3 gap-8">
                                {/* Cart Items */}
                                <div className="lg:col-span-2 space-y-6">
                                    <AnimatePresence>
                                        {cartItems.map((item, index) => {
                                            const itemPriceRub = calculateItemPrice(item);
                                            const itemTotalRub = calculateItemTotal(item);
                                            const originalItemTotalRub = calculateOriginalItemTotal(item);

                                            return (
                                                <motion.div
                                                    key={item.id}
                                                    layout
                                                    initial={{ opacity: 0, x: -20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    exit={{ opacity: 0, x: -20 }}
                                                    transition={{ duration: 0.3, delay: index * 0.1 }}
                                                    className="bg-gray-900/60 backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden border border-gray-800"
                                                >
                                                    <div className="p-4 sm:p-6">
                                                        <div className="flex flex-col sm:flex-row items-start space-y-4 sm:space-y-0 sm:space-x-6">
                                                            {/* Product Image */}
                                                            <div className="relative flex-shrink-0">
                                                                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center p-3">
                                                                    <div className="text-2xl sm:text-4xl">
                                                                        {item.image.includes('text=') ?
                                                                            <img src={item.image} alt={item.name} className="w-12 h-12 sm:w-16 sm:h-16 object-contain" /> :
                                                                            item.image}
                                                                    </div>
                                                                </div>
                                                                {item.discount && (
                                                                    <div className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-pink-600 text-white px-2 py-1 rounded-full text-xs font-bold">
                                                                        -{item.discount}%
                                                                    </div>
                                                                )}
                                                            </div>

                                                            {/* Product Info */}
                                                            <div className="flex-1 w-full space-y-3">
                                                                <div>
                                                                    <div className="flex justify-between items-start">
                                                                        <div className="flex-1">
                                                                            <h3 className="text-base sm:text-lg font-bold text-white truncate">{item.name}</h3>
                                                                            <p className="text-xs sm:text-sm text-gray-400 line-clamp-2">{item.description}</p>
                                                                        </div>
                                                                        <button
                                                                            onClick={() => removeItem(item.id)}
                                                                            className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 transition-colors ml-2 flex-shrink-0"
                                                                        >
                                                                            <Trash2 className="h-4 w-4 text-red-400" />
                                                                        </button>
                                                                    </div>
                                                                </div>

                                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0">
                                                                    {/* Quantity Controls */}
                                                                    <div className="flex items-center space-x-3 sm:space-x-4">
                                                                        <motion.button
                                                                            whileHover={{ scale: 1.1 }}
                                                                            whileTap={{ scale: 0.9 }}
                                                                            className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-800 hover:bg-gray-700 flex items-center justify-center transition-colors"
                                                                            onClick={() => decrementQuantity(item.id)}
                                                                        >
                                                                            <Minus className="h-3 sm:h-4 w-3 sm:w-4 text-gray-300" />
                                                                        </motion.button>

                                                                        <span className="text-lg sm:text-xl font-bold text-white min-w-[1.5rem] sm:min-w-[2rem] text-center">
                                      {item.quantity}
                                    </span>

                                                                        <motion.button
                                                                            whileHover={{ scale: 1.1 }}
                                                                            whileTap={{ scale: 0.9 }}
                                                                            className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 flex items-center justify-center transition-all"
                                                                            onClick={() => incrementQuantity(item.id)}
                                                                        >
                                                                            <Plus className="h-3 sm:h-4 w-3 sm:w-4 text-white" />
                                                                        </motion.button>
                                                                    </div>

                                                                    {/* Price */}
                                                                    <div className="text-right sm:text-right">
                                                                        {item.discount ? (
                                                                            <>
                                                                                <div className="text-xl sm:text-2xl font-bold text-white">
                                                                                    {formatRub(itemTotalRub)} ₽
                                                                                </div>
                                                                                <div className="text-xs sm:text-sm text-gray-400 line-through">
                                                                                    {formatRub(originalItemTotalRub)} ₽
                                                                                </div>
                                                                            </>
                                                                        ) : (
                                                                            <div className="text-xl sm:text-2xl font-bold text-white">
                                                                                {formatRub(itemTotalRub)} ₽
                                                                            </div>
                                                                        )}
                                                                        <div className="text-xs sm:text-sm text-gray-400">
                                                                            {formatRub(itemPriceRub)} ₽ за шт.
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            );
                                        })}
                                    </AnimatePresence>
                                </div>

                                {/* Order Summary */}
                                <div className="lg:col-span-1">
                                    <div className="bg-gray-900/60 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-800 p-6 sticky top-24">
                                        <h3 className="text-xl font-bold text-white mb-6">Итог заказа</h3>

                                        <div className="space-y-4 mb-6">
                                            <div className="flex justify-between text-gray-300">
                                                <span>Товары ({cartCount})</span>
                                                <span>{formatRub(originalTotal)} ₽</span>
                                            </div>

                                            {totalDiscount > 0 && (
                                                <div className="flex justify-between text-green-400">
                                                    <span>Скидка</span>
                                                    <span>-{formatRub(totalDiscount)} ₽</span>
                                                </div>
                                            )}

                                            <div className="flex justify-between text-gray-300">
                                                <span>Доставка</span>
                                                <span className="text-green-400">Бесплатно</span>
                                            </div>

                                            <div className="border-t border-gray-800 pt-4 mt-4">
                                                <div className="flex justify-between text-xl font-bold text-white">
                                                    <span>Итого</span>
                                                    <span>{formatRub(cartTotal)} ₽</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Secure Payment Info */}
                                        <div className="bg-gray-800/50 rounded-xl p-4 mb-6">
                                            <div className="flex items-center space-x-3 mb-3">
                                                <Shield className="h-5 w-5 text-green-400" />
                                                <span className="text-sm text-gray-300">Безопасная оплата</span>
                                            </div>
                                            <div className="flex items-center space-x-4">
                                                <CreditCard className="h-8 w-8 text-blue-400" />
                                                <div className="text-xs text-gray-400">
                                                    Ваши платежные данные защищены шифрованием
                                                </div>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="space-y-4">
                                            <motion.button
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={handleCheckoutClick}
                                                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-4 px-6 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center space-x-3"
                                                disabled={isConfirmingOrder}
                                            >
                                                {orderPlaced ? (
                                                    <>
                                                        <CheckCircle className="h-5 w-5 text-green-400" />
                                                        <span>Заказ оформлен!</span>
                                                    </>
                                                ) : isConfirmingOrder ? (
                                                    <>
                                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                                        <span>Создание заказа...</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <span>Перейти к оплате</span>
                                                        <ArrowRight className="h-5 w-5" />
                                                    </>
                                                )}
                                            </motion.button>

                                            <motion.button
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                className="w-full bg-gray-800/50 hover:bg-gray-800 text-white py-3 px-6 rounded-xl font-medium transition-colors"
                                                onClick={() => setCurrentView('products')}
                                            >
                                                Продолжить покупки
                                            </motion.button>

                                            <motion.button
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                className="w-full text-red-400 hover:text-red-300 hover:bg-red-500/10 py-3 px-6 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2"
                                                onClick={clearCart}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                                <span>Очистить корзину</span>
                                            </motion.button>
                                        </div>

                                        {/* Trust Badges */}
                                        <div className="mt-8 pt-6 border-t border-gray-800 grid grid-cols-3 gap-4 text-center">
                                            <div>
                                                <div className="text-2xl mb-1">🚚</div>
                                                <div className="text-xs text-gray-400">Бесплатная доставка</div>
                                            </div>
                                            <div>
                                                <div className="text-2xl mb-1">↩️</div>
                                                <div className="text-xs text-gray-400">30 дней возврата</div>
                                            </div>
                                            <div>
                                                <div className="text-2xl mb-1">🔒</div>
                                                <div className="text-xs text-gray-400">Безопасная оплата</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </motion.div>
                )}
            </main>

            {/* AI Assistant Window (Shows on both Products and Cart pages) */}
            <AnimatePresence>
                {assistantOpen && (
                    <div className="fixed inset-0 z-50 flex items-end justify-end p-4 max-md:p-0 pointer-events-auto">
                        {/* Assistant Window */}
                        <motion.div
                            initial={{ opacity: 0, y: 100, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 100, scale: 0.9 }}
                            transition={{ type: "spring", damping: 25 }}
                            className="relative w-full max-w-md bg-transparent rounded-2xl overflow-hidden pointer-events-auto shadow-2xl"
                            style={{
                              maxHeight: 'calc(100vh - 100px)', // Account for navbar height in both views
                              display: 'flex',
                              flexDirection: 'column',
                              height: 'auto'
                            }}
                        >
                            {/* Main Assistant Card */}
                            <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 backdrop-blur-2xl border border-white/10 rounded-2xl p-6 flex flex-col flex-1 overflow-hidden">
                                {/* Assistant Header */}
                                <div className="flex items-start justify-between mb-6">
                                    <div className="flex items-center space-x-4">
                                        <div className="relative">
                                            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white/20 shadow-lg">
                                                <img
                                                    src="https://png.pngtree.com/png-vector/20240726/ourlarge/pngtree-robot-girl-png-image_13137243.png"
                                                    alt="AI Assistant Sophia"
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full border-2 border-gray-900 flex items-center justify-center">
                                                <Bot className="h-3 w-3 text-white" />
                                            </div>
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold text-white">София</h3>
                                            <p className="text-sm text-blue-300">
                                                {currentView === 'cart' ? 'AI-помощник для оформления заказа' : 'AI-помощник TechStore'}
                                            </p>
                                            <div className="flex items-center space-x-1 mt-1">
                                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                                <span className="text-xs text-gray-400">
                                                    {cartCount > 0
                                                        ? `${cartCount} ${cartCount % 10 === 1 && cartCount % 100 !== 11 ? 'товар' : (cartCount % 10 >= 2 && cartCount % 10 <= 4 && (cartCount % 100 < 10 || cartCount % 100 >= 20)) ? 'товара' : 'товаров'} в корзине`
                                                        : currentView === 'cart' ? 'Готова помочь с оформлением' : 'Готова помочь'
                                                    }
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleCloseAssistant}
                                        className="p-2 hover:bg-white/10 rounded-full transition-colors"
                                    >
                                        <XCircle className="h-5 w-5 text-gray-400 hover:text-white" />
                                    </button>
                                </div>

                                {/* Scrollable chat content */}
                                <div
                                    className="flex-1 overflow-y-auto overscroll-contain pr-2 mb-4 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent"
                                    style={{
                                      WebkitOverflowScrolling: 'touch' // For iOS smooth scrolling
                                    }}
                                >
                                    <div ref={chatContainerRef} className="space-y-4">
                                    {assistantMessages.map((message) => (
                                        <motion.div
                                            key={message.id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                        >
                                            <div
                                                className={`max-w-[80%] rounded-2xl p-4 ${message.sender === 'user'
                                                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-br-none'
                                                    : message.type === 'action'
                                                        ? 'bg-gradient-to-r from-green-600/20 to-emerald-600/20 border border-green-500/20 text-gray-100 rounded-bl-none'
                                                        : message.type === 'cart_summary'
                                                            ? 'bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/20 text-gray-100 rounded-bl-none'
                                                            : message.type === 'suggestion'
                                                                ? 'bg-gradient-to-r from-amber-600/20 to-orange-600/20 border border-amber-500/20 text-gray-100 rounded-bl-none'
                                                                : message.type === 'checkout'
                                                                    ? 'bg-gradient-to-r from-indigo-600/20 to-blue-600/20 border border-indigo-500/20 text-gray-100 rounded-bl-none'
                                                                    : message.type === 'success'
                                                                        ? 'bg-gradient-to-r from-emerald-600/20 to-green-600/20 border border-emerald-500/20 text-gray-100 rounded-bl-none'
                                                                        : 'bg-white/10 backdrop-blur-sm text-gray-100 rounded-bl-none border border-white/5'
                                                }`}
                                            >
                                                <div className="whitespace-pre-line">{message.text}</div>
                                                <div className={`text-xs mt-2 ${message.sender === 'user' ? 'text-blue-200' : 'text-gray-400'}`}>
                                                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}

                                    {/* Typing indicator */}
                                    {isTyping && (
                                        <div className="flex items-center space-x-2 bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/5">
                                            <div className="flex space-x-1">
                                                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                            </div>
                                            <span className="text-sm text-gray-400">София печатает...</span>
                                        </div>
                                    )}

                                    {/* Невидимый элемент для автопрокрутки */}
                                    <div ref={messagesEndRef} />
                                    </div> {/* Close the chatContainerRef div */}
                                </div> {/* Close the scrollable container */}

                                {/* Шаги оформления заказа (только на странице корзины) */}
                                {currentView === 'cart' && checkoutStep !== 'cart' && (
                                    <div className="mb-4 p-3 bg-gradient-to-r from-indigo-500/10 to-blue-500/10 rounded-xl border border-indigo-500/20">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-sm font-medium text-white">Оформление заказа</span>
                                            <div className="flex items-center space-x-1">
                                                <div className={`w-2 h-2 rounded-full ${checkoutStep === 'shipping' ? 'bg-blue-400' : 'bg-green-400'}`}></div>
                                                <div className={`w-2 h-2 rounded-full ${checkoutStep === 'payment' ? 'bg-blue-400' : checkoutStep === 'confirm' ? 'bg-green-400' : 'bg-gray-600'}`}></div>
                                                <div className={`w-2 h-2 rounded-full ${checkoutStep === 'confirm' ? 'bg-blue-400' : 'bg-gray-600'}`}></div>
                                            </div>
                                        </div>
                                        <div className="text-xs text-gray-400">
                                            {checkoutStep === 'shipping' && 'Шаг 1: Выбор доставки'}
                                            {checkoutStep === 'payment' && 'Шаг 2: Выбор оплаты'}
                                            {checkoutStep === 'confirm' && 'Шаг 3: Подтверждение'}
                                        </div>
                                    </div>
                                )}

                                {/* Действия для оформления заказа (шаги) */}
                                {currentView === 'cart' && checkoutStep !== 'cart' && (
                                    <div className="mb-4">
                                        <div className="grid grid-cols-1 gap-2">
                                            {getCheckoutActions().map((action) => (
                                                <motion.button
                                                    key={action.id}
                                                    whileHover={{ scale: 1.02 }}
                                                    whileTap={{ scale: 0.98 }}
                                                    onClick={() => {
                                                        if (action.id === 'confirm') {
                                                            handleConfirmOrder();
                                                        } else if (action.id === 'edit') {
                                                            setCheckoutStep('cart');
                                                            const editMessage: ChatMessage = {
                                                                id: assistantMessages.length + 1,
                                                                text: "Хорошо, вернулись к корзине. Что хотите изменить?",
                                                                sender: 'assistant',
                                                                timestamp: new Date(),
                                                                type: 'info'
                                                            };
                                                            setAssistantMessages(prev => [...prev, editMessage]);
                                                        } else if (checkoutStep === 'shipping') {
                                                            handleSelectShipping(action.label);
                                                        } else if (checkoutStep === 'payment') {
                                                            handleSelectPayment(action.label);
                                                        }
                                                    }}
                                                    className={`px-4 py-3 text-sm rounded-xl transition-all border flex flex-col items-start ${action.id === 'confirm'
                                                        ? 'bg-gradient-to-r from-green-600/20 to-emerald-600/20 hover:from-green-600/30 hover:to-emerald-600/30 text-white border-green-500/20'
                                                        : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/5'
                                                    }`}
                                                    disabled={action.id === 'confirm' && isConfirmingOrder}
                                                >
                                                    <div className="flex items-center space-x-2 mb-1">
                                                        {action.id === 'confirm' && isConfirmingOrder ? (
                                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                                        ) : (
                                                            <span className="font-medium">{action.label}</span>
                                                        )}
                                                    </div>
                                                    <span className="text-xs text-gray-400">
                                                        {action.id === 'confirm' && isConfirmingOrder
                                                            ? 'Создание заказа...'
                                                            : action.desc}
                                                    </span>
                                                </motion.button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Quick Actions - в зависимости от страницы */}
                                <div className="mb-4">
                                    <p className="text-sm text-gray-400 mb-2">Быстрые действия:</p>
                                    <div className="grid grid-cols-2 gap-2">
                                        {(currentView === 'cart' ? (
                                            // Действия для страницы корзины
                                            cartItems.length > 0 ? [
                                                { id: 'checkout', label: '⚡ Быстрое оформление', icon: Zap },
                                                { id: 'summary', label: '📊 Детали корзины', icon: TrendingUp },
                                                { id: 'recommend', label: '🎁 Дополнить заказ', icon: Gift },
                                                { id: 'back_to_products', label: '🛍️ К товарам', icon: Package }
                                            ] : [
                                                { id: 'back_to_products', label: '🛍️ К товарам', icon: Package },
                                                { id: 'help', label: '❓ Помощь', icon: HelpCircle }
                                            ]
                                        ) : (
                                            // Действия для страницы товаров
                                            cartItems.length > 0 ? [
                                                { id: 'checkout', label: '⚡ Оформить заказ', icon: Zap },
                                                { id: 'summary', label: '📊 Сводка по корзине', icon: TrendingUp },
                                                { id: 'recommend', label: '🎁 Рекомендации', icon: Gift },
                                                { id: 'help', label: '❓ Помощь с покупкой', icon: HelpCircle }
                                            ] : [
                                                { id: 'help', label: '❓ Помощь с выбором', icon: HelpCircle }
                                            ]
                                        ))
                                            .map((action) => (
                                                <motion.button
                                                    key={action.id}
                                                    whileHover={{ scale: 1.02 }}
                                                    whileTap={{ scale: 0.98 }}
                                                    onClick={() => handleQuickAction(action.id)}
                                                    className="px-3 py-2 text-sm bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl transition-all border border-white/5 flex items-center space-x-2 justify-center"
                                                >
                                                    <action.icon className="h-3 w-3" />
                                                    <span className="text-xs">{action.label}</span>
                                                </motion.button>
                                            ))}
                                    </div>
                                </div>

                                {/* Информация о корзине (если есть товары) */}
                                {cartCount > 0 && (
                                    <div className="mb-4 p-3 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl border border-white/5">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-2">
                                                <ShoppingCart className="h-4 w-4 text-blue-400" />
                                                <div>
                                                    <span className="text-sm text-gray-300">Корзина:</span>
                                                    <div className="text-xs text-gray-400">{cartCount} {cartCount % 10 === 1 && cartCount % 100 !== 11 ? 'товар' : (cartCount % 10 >= 2 && cartCount % 10 <= 4 && (cartCount % 100 < 10 || cartCount % 100 >= 20)) ? 'товара' : 'товаров'}</div>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-sm font-semibold text-white">{formatRub(cartTotal)} ₽</div>
                                                {totalDiscount > 0 && (
                                                    <div className="text-xs text-green-400">Скидка {formatRub(totalDiscount)} ₽</div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Input Area */}
                                <div className="space-y-3">
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={userMessage}
                                            onChange={(e) => setUserMessage(e.target.value)}
                                            onKeyPress={(e) => {
                                                if (e.key === 'Enter') {
                                                    handleSendMessage();
                                                    e.preventDefault();
                                                }
                                            }}
                                            placeholder={currentView === 'cart'
                                                ? (cartItems.length > 0
                                                        ? "Задайте вопрос о оформлении заказа..."
                                                        : "Спросите о товарах или помощи..."
                                                )
                                                : (cartItems.length > 0
                                                        ? "Спросите о корзине или товарах..."
                                                        : "Спросите у Софии о товарах..."
                                                )
                                            }
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 backdrop-blur-sm"
                                        />
                                        <div className="absolute right-3 top-3">
                                            <Sparkles className="h-4 w-4 text-blue-400/50" />
                                        </div>
                                    </div>
                                    <div className="flex space-x-2">
                                        <motion.button
                                            whileHover={{ scale: 1.03 }}
                                            whileTap={{ scale: 0.97 }}
                                            onClick={handleSendMessage}
                                            disabled={!userMessage.trim()}
                                            className={`flex-1 py-3 rounded-xl font-medium ${userMessage.trim()
                                                ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg'
                                                : 'bg-white/5 text-gray-500 cursor-not-allowed'
                                            }`}
                                        >
                                            Отправить
                                        </motion.button>
                                        {currentView === 'cart' ? (
                                            <motion.button
                                                whileHover={{ scale: 1.03 }}
                                                whileTap={{ scale: 0.97 }}
                                                onClick={() => setCurrentView('products')}
                                                className="px-6 py-3 bg-gradient-to-r from-amber-600/20 to-orange-600/20 hover:from-amber-600/30 hover:to-orange-600/30 text-gray-300 rounded-xl font-medium border border-amber-500/20 flex items-center space-x-2"
                                            >
                                                <Package className="h-4 w-4" />
                                                <span>Товары</span>
                                            </motion.button>
                                        ) : cartCount > 0 && (
                                            <motion.button
                                                whileHover={{ scale: 1.03 }}
                                                whileTap={{ scale: 0.97 }}
                                                onClick={() => setCurrentView('cart')}
                                                className="px-6 py-3 bg-gradient-to-r from-green-600/20 to-emerald-600/20 hover:from-green-600/30 hover:to-emerald-600/30 text-gray-300 rounded-xl font-medium border border-green-500/20 flex items-center space-x-2"
                                            >
                                                <ShoppingCart className="h-4 w-4" />
                                                <span>Корзина</span>
                                            </motion.button>
                                        )}
                                        <motion.button
                                            whileHover={{ scale: 1.03 }}
                                            whileTap={{ scale: 0.97 }}
                                            onClick={handleCloseAssistant}
                                            className="px-6 py-3 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl font-medium border border-white/10"
                                        >
                                            Закрыть
                                        </motion.button>
                                    </div>
                                </div>
                            </div>

                            {/* Decorative Elements */}
                            <div className="absolute -top-4 -left-4 w-8 h-8 bg-blue-500/20 rounded-full blur-xl"></div>
                            <div className="absolute -bottom-4 -right-4 w-12 h-12 bg-purple-500/20 rounded-full blur-xl"></div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Иконка помощника после закрытия */}
            <AnimatePresence>
                {!assistantOpen && showAssistantIcon && (
                    <motion.button
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0 }}
                        transition={{ type: "spring" }}
                        onClick={handleOpenAssistant}
                        className="fixed bottom-6 right-6 z-40 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-full shadow-2xl hover:shadow-3xl hover:scale-110 transition-all duration-300 group"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <div className="relative w-12 h-12">
                            {/* Аватар девушки */}
                            <div className="absolute inset-0 rounded-full overflow-hidden border-2 border-white/30">
                                <img
                                    src="https://png.pngtree.com/png-vector/20240726/ourlarge/pngtree-robot-girl-png-image_13137243.png"
                                    alt="AI Assistant Sophia"
                                    className="w-full h-full object-cover"
                                />
                            </div>

                            {/* Мигающий знак вопроса */}
                            <motion.div
                                className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg"
                                animate={{
                                    scale: [1, 1.2, 1],
                                    boxShadow: [
                                        '0 0 0 0 rgba(239, 68, 68, 0.7)',
                                        '0 0 0 10px rgba(239, 68, 68, 0)',
                                        '0 0 0 0 rgba(239, 68, 68, 0)'
                                    ]
                                }}
                                transition={{
                                    duration: 2,
                                    repeat: Infinity,
                                    repeatType: "loop"
                                }}
                            >
                                <HelpCircle className="h-4 w-4 text-white" />
                            </motion.div>

                            {/* AI индикатор */}
                            <div className="absolute -bottom-1 -left-1 w-5 h-5 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full border-2 border-gray-900 flex items-center justify-center">
                                <Bot className="h-2.5 w-2.5 text-white" />
                            </div>

                            {/* Показатель корзины на иконке */}
                            {cartCount > 0 && (
                                <div className="absolute -top-1 -left-1 w-6 h-6 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full border-2 border-gray-900 flex items-center justify-center">
                                    <span className="text-xs font-bold text-white">{cartCount}</span>
                                </div>
                            )}
                        </div>

                        {/* Тултип */}
                        <div className="absolute right-16 bottom-1/2 translate-y-1/2 bg-gray-900/90 backdrop-blur-sm text-white px-3 py-2 rounded-lg whitespace-nowrap text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                            <span className="flex items-center space-x-2">
                                <Sparkles className="h-3 w-3 text-yellow-400" />
                                <span>
                                    {cartCount > 0
                                        ? `${cartCount} ${cartCount % 10 === 1 && cartCount % 100 !== 11 ? 'товар' : (cartCount % 10 >= 2 && cartCount % 10 <= 4 && (cartCount % 100 < 10 || cartCount % 100 >= 20)) ? 'товара' : 'товаров'} в корзине - помощь в оформлении`
                                        : currentView === 'cart'
                                            ? 'Помощь с оформлением заказа'
                                            : 'Консультация с AI-помощником'
                                    }
                                </span>
                            </span>
                        </div>
                    </motion.button>
                )}
            </AnimatePresence>

            {/* Footer */}
            <footer className="relative mt-12 py-8 px-6 border-t border-gray-800">
                <div className="container mx-auto text-center">
                    <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
                        <div className="flex items-center space-x-3">
                            <ShoppingCart className="h-6 w-6 text-blue-400" />
                            <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                TechStore
              </span>
                        </div>
                        <div className="text-gray-500 text-sm">
                            © {new Date().getFullYear()} TechStore. Все права защищены.
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default App;