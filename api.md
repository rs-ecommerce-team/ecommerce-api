## Общая информация

- **Формат данных:** `application/json`
- **Авторизация:** Bearer Token (JWT). Передается в заголовке запроса:
  ```http
  Authorization: Bearer <access_token>
  ```
- **Обработка ошибок валидации (`400 Bad Request`):** При несоответствии входных данных правилам DTO сервер возвращает стандартный ответ:
  ```json
  {
    "statusCode": 400,
    "message": [
      "email must be an email",
      "password must be longer than or equal to 6 characters"
    ],
    "error": "Bad Request"
  }
  ```
- **Ошибка авторизации (`401 Unauthorized`):** Возвращается при отсутствии или невалидности JWT-токена для защищенных эндпоинтов.

---

## Сводная таблица эндпоинтов

| Раздел | Метод | URL | Auth | Описание |
| :--- | :--- | :--- | :---: | :--- |
| **Auth** | `POST` | `/auth/register` | Нет | Регистрация нового пользователя |
| **Auth** | `POST` | `/auth/login` | Нет | Вход в систему и получение JWT-токена |
| **Products** | `GET` | `/products` | Нет | Получить список всех товаров |
| **Products** | `GET` | `/products/search` | Нет | Поиск товаров по строке |
| **Products** | `GET` | `/products/categories` | Нет | Получить список всех категорий |
| **Products** | `GET` | `/products/category/:category` | Нет | Получить товары конкретной категории |
| **Products** | `GET` | `/products/:id` | Нет | Получить детальную карточку товара |
| **Cart** | `GET` | `/cart` | Да | Получить корзину текущего пользователя |
| **Cart** | `POST` | `/cart` | Да | Добавить товар в корзину |
| **Cart** | `PATCH` | `/cart/:productId` | Да | Обновить количество товара в корзине |
| **Cart** | `DELETE` | `/cart/:productId` | Да | Удалить конкретный товар из корзины |
| **Cart** | `DELETE` | `/cart` | Да | Очистить всю корзину |
| **Favorites** | `GET` | `/favorites` | Да | Получить список избранного |
| **Favorites** | `POST` | `/favorites/:productId` | Да | Добавить товар в избранное |
| **Favorites** | `DELETE` | `/favorites/:productId` | Да | Удалить товар из избранного |

---

## 1. Аутентификация (`/auth`)

### Регистрация пользователя

- **Метод и путь:** `POST /auth/register`
- **Авторизация:** Не требуется
- **Тело запроса (`RegisterDto`):**

| Поле | Тип | Обязательно | Правила валидации |
| :--- | :--- | :---: | :--- |
| `name` | `string` | Да | Строка, минимум 2 символа (`@MinLength(2)`) |
| `email` | `string` | Да | Валидный адрес электронной почты (`@IsEmail()`) |
| `password` | `string` | Да | Строка, минимум 6 символов (`@MinLength(6)`) |

- **Пример запроса:**
  ```json
  {
    "name": "Иван Иванов",
    "email": "user@example.com",
    "password": "password123"
  }
  ```

- **Успешный ответ (`201 Created`):**
  ```json
  {
    "id": 1,
    "email": "user@example.com",
    "name": "Иван Иванов",
    "createdAt": "2026-12-03T20:00:00.000Z",
    "updatedAt": "2026-12-03T20:00:00.000Z"
  }
  ```

---

### Вход в систему

- **Метод и путь:** `POST /auth/login`
- **Авторизация:** Не требуется
- **Тело запроса (`LoginDto`):**

| Поле | Тип | Обязательно | Правила валидации |
| :--- | :--- | :---: | :--- |
| `email` | `string` | Да | Валидный адрес электронной почты (`@IsEmail()`) |
| `password` | `string` | Да | Непустая строка, минимум 1 символ (`@MinLength(1)`) |

- **Пример запроса:**
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```

- **Успешный ответ (`200 OK`):**
  ```json
  {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```

---

## 2. Товары (`/products`)

Все эндпоинты данного раздела являются публичными.

### Общие Query-параметры (`GetProductsQueryDto`)

Используются для фильтрации, пагинации и сортировки в эндпоинтах `GET /products`, `GET /products/search` и `GET /products/category/:category`:

| Параметр | Тип | Обязательно | Правила валидации и описание |
| :--- | :--- | :---: | :--- |
| `limit` | `number` | Нет | Целое число от `0` до `200` (`@Min(0)`, `@Max(200)`). Количество возвращаемых элементов |
| `skip` | `number` | Нет | Целое число `>= 0` (`@Min(0)`). Количество пропускаемых элементов (смещение) |
| `select` | `string` | Нет | Список полей через запятую (`/^[a-zA-Z0-9_,]+$/`), например: `id,title,price,thumbnail` |
| `sortBy` | `string` | Нет | Поле сортировки. Допустимые значения: `id`, `title`, `price`, `rating`, `stock`, `discountPercentage`, `category`, `brand` |
| `order` | `string` | Нет | Направление сортировки: `asc` или `desc` |

---

### Получить список товаров

- **Метод и путь:** `GET /products`
- **Авторизация:** Не требуется
- **Query-параметры:** Поддерживает все параметры из `GetProductsQueryDto`.
- **Пример запроса:**
  ```http
  GET /products?limit=10&skip=0&sortBy=price&order=asc&select=id,title,price
  ```
- **Успешный ответ (`200 OK` — `ProductsResponse`):**
  ```json
  {
    "products": [
      {
        "id": 1,
        "title": "Essence Mascara Lash Princess",
        "price": 9.99
      }
    ],
    "total": 194,
    "skip": 0,
    "limit": 10
  }
  ```

---

### Поиск товаров

- **Метод и путь:** `GET /products/search`
- **Авторизация:** Не требуется
- **Query-параметры (`SearchProductsQueryDto`):** Все параметры из `GetProductsQueryDto` + поисковый параметр:

| Параметр | Тип | Обязательно | Правила валидации и описание |
| :--- | :--- | :---: | :--- |
| `q` | `string` | Нет | Поисковый запрос (пробелы по краям обрезаются автоматически). Максимум 100 символов (`@MaxLength(100)`) |

- **Пример запроса:**
  ```http
  GET /products/search?q=phone&limit=5
  ```
- **Успешный ответ (`200 OK` — `ProductsResponse`):**
  ```json
  {
    "products": [
      {
        "id": 101,
        "title": "Apple AirPods Max Silver",
        "price": 549.99
      }
    ],
    "total": 1,
    "skip": 0,
    "limit": 5
  }
  ```

---

### Получить список всех категорий

- **Метод и путь:** `GET /products/categories`
- **Авторизация:** Не требуется
- **Успешный ответ (`200 OK` — `Category[]`):**
  ```json
  [
    {
      "slug": "beauty",
      "name": "Beauty",
      "url": "https://dummyjson.com/products/category/beauty"
    },
    {
      "slug": "smartphones",
      "name": "Smartphones",
      "url": "https://dummyjson.com/products/category/smartphones"
    }
  ]
  ```

---

### Получить товары по категории

- **Метод и путь:** `GET /products/category/:category`
- **Авторизация:** Не требуется
- **Параметры пути:**
  - `category` (`string`) — slug категории (например, `smartphones`).
- **Query-параметры:** Поддерживает все параметры из `GetProductsQueryDto`.
- **Пример запроса:**
  ```http
  GET /products/category/smartphones?limit=5&sortBy=rating&order=desc
  ```
- **Успешный ответ (`200 OK` — `ProductsResponse`):** Объект со списком товаров выбранной категории и метаданными пагинации.

---

### Получить информацию об одном товаре

- **Метод и путь:** `GET /products/:id`
- **Авторизация:** Не требуется
- **Параметры пути:**
  - `id` (`number`) — ID товара (целое число, валидируется через `ParseIntPipe`).
- **Успешный ответ (`200 OK` — `Product`):**
  ```json
  {
    "id": 1,
    "title": "Essence Mascara Lash Princess",
    "description": "The Essence Mascara Lash Princess is a popular mascara known for its volumizing and lengthening effects.",
    "category": "beauty",
    "price": 9.99,
    "discountPercentage": 7.17,
    "rating": 4.94,
    "stock": 5,
    "tags": ["beauty", "mascara"],
    "brand": "Essence",
    "sku": "RCH45Q1A",
    "weight": 2,
    "dimensions": {
      "width": 23.17,
      "height": 14.43,
      "depth": 28.01
    },
    "warrantyInformation": "1 month warranty",
    "shippingInformation": "Ships in 1 month",
    "availabilityStatus": "Low Stock",
    "reviews": [
      {
        "rating": 5,
        "comment": "Very satisfied!",
        "date": "2026-05-23T08:56:21.618Z",
        "reviewerName": "John Doe",
        "reviewerEmail": "john@example.com"
      }
    ],
    "returnPolicy": "30 days return policy",
    "minimumOrderQuantity": 1,
    "meta": {
      "createdAt": "2026-05-23T08:56:21.618Z",
      "updatedAt": "2026-05-23T08:56:21.618Z",
      "barcode": "9164035109868",
      "qrCode": "https://cdn.dummyjson.com/public/qr-code.png"
    },
    "images": [
      "https://cdn.dummyjson.com/products/images/beauty/Essence%20Mascara%20Lash%20Princess/1.png"
    ],
    "thumbnail": "https://cdn.dummyjson.com/products/images/beauty/Essence%20Mascara%20Lash%20Princess/thumbnail.png"
  }
  ```

---

## 3. Корзина (`/cart`)

Все эндпоинты защищены `JwtAuthGuard`. Идентификатор пользователя (`userId`) извлекается из JWT-токена.

### Получить корзину пользователя

- **Метод и путь:** `GET /cart`
- **Авторизация:** Требуется
- **Успешный ответ (`200 OK`):**
  ```json
  {
    "id": 1,
    "userId": 42,
    "items": [
      {
        "id": 10,
        "cartId": 1,
        "productId": 105,
        "quantity": 2,
        "createdAt": "2026-12-03T18:00:00.000Z",
        "updatedAt": "2026-12-03T18:05:00.000Z"
      }
    ],
    "createdAt": "2026-12-01T10:00:00.000Z",
    "updatedAt": "2026-12-03T18:05:00.000Z"
  }
  ```

---

### Добавить товар в корзину

- **Метод и путь:** `POST /cart`
- **Авторизация:** Требуется
- **Тело запроса (`AddToCartDto`):**

| Поле | Тип | Обязательно | Правила валидации |
| :--- | :--- | :---: | :--- |
| `productId` | `number` | Да | Положительное целое число (`@IsInt()`, `@IsPositive()`) |
| `quantity` | `number` | Нет | Положительное целое число (`@IsInt()`, `@IsPositive()`). По умолчанию `1` |

- **Пример запроса:**
  ```json
  {
    "productId": 105,
    "quantity": 2
  }
  ```
- **Успешный ответ (`201 Created`):** Обновленная корзина или добавленная позиция `CartItem`.

---

### Изменить количество товара в корзине

- **Метод и путь:** `PATCH /cart/:productId`
- **Авторизация:** Требуется
- **Параметры пути:**
  - `productId` (`number`) — ID товара (целое число, `ParseIntPipe`).
- **Тело запроса (`UpdateCartItemDto`):**

| Поле | Тип | Обязательно | Правила валидации |
| :--- | :--- | :---: | :--- |
| `quantity` | `number` | Да | Целое число `>= 0` (`@IsInt()`, `@Min(0)`). Передача `0` удаляет позицию из корзины |

- **Пример запроса:**
  ```json
  {
    "quantity": 5
  }
  ```
- **Успешный ответ (`200 OK`):** Обновленная позиция `CartItem` или актуальное состояние корзины.

---

### Удалить товар из корзины

- **Метод и путь:** `DELETE /cart/:productId`
- **Авторизация:** Требуется
- **Параметры пути:**
  - `productId` (`number`) — ID товара (целое число, `ParseIntPipe`).
- **Успешный ответ (`200 OK`):** Подтверждение удаления или актуальное состояние корзины.

---

### Очистить всю корзину

- **Метод и путь:** `DELETE /cart`
- **Авторизация:** Требуется
- **Успешный ответ (`200 OK`):** Пустая корзина или статус выполнения операции.

---

## 4. Избранное (`/favorites`)

Все эндпоинты требуют авторизации. Идентификатор пользователя (`userId`) извлекается из токена.

### Получить список избранных товаров

- **Метод и путь:** `GET /favorites`
- **Авторизация:** Требуется
- **Успешный ответ (`200 OK`):**
  ```json
  [
    {
      "id": 5,
      "userId": 42,
      "productId": 105,
      "createdAt": "2026-12-03T19:00:00.000Z"
    }
  ]
  ```

---

### Добавить товар в избранное

- **Метод и путь:** `POST /favorites/:productId`
- **Авторизация:** Требуется
- **Параметры пути:**
  - `productId` (`number`) — ID товара (целое число, `ParseIntPipe`).
- **Успешный ответ (`201 Created`):**
  ```json
  {
    "id": 5,
    "userId": 42,
    "productId": 105,
    "createdAt": "2026-12-03T19:00:00.000Z"
  }
  ```

---

### Удалить товар из избранного

- **Метод и путь:** `DELETE /favorites/:productId`
- **Авторизация:** Требуется
- **Параметры пути:**
  - `productId` (`number`) — ID товара (целое число, `ParseIntPipe`).
- **Успешный ответ (`200 OK`):** Подтверждение удаления записи из избранного.

---

## Модели данных

### Схема базы данных (Prisma)

- **User:** `id`, `email` (unique), `password`, `name?`, `cart?`, `favorites[]`, `createdAt`, `updatedAt`
- **Cart:** `id`, `userId` (unique), `items[]`, `createdAt`, `updatedAt`
- **CartItem:** `id`, `cartId`, `productId`, `quantity` (default: `1`), `createdAt`, `updatedAt` *(уникальный индекс: `[cartId, productId]`)*
- **Favorite:** `id`, `userId`, `productId`, `createdAt` *(уникальный индекс: `[userId, productId]`)*
