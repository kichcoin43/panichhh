
# Panic Button Server - Deployment на Render.com

## Инструкция по развёртыванию на Render

### Шаг 1: Получите Firebase Service Account Key

1. Откройте [Firebase Console](https://console.firebase.google.com/)
2. Выберите проект `panicbutton-e7e77`
3. Нажмите на шестеренку ⚙️ → **Project Settings**
4. Перейдите на вкладку **Service Accounts**
5. Нажмите **Generate new private key**
6. Сохраните файл как `serviceAccountKey.json`

### Шаг 2: Создайте аккаунт на Render

1. Откройте https://render.com/
2. Нажмите **Get Started** или **Sign Up**
3. Войдите через GitHub (рекомендуется)

### Шаг 3: Загрузите код на GitHub

1. Создайте новый репозиторий на GitHub
2. Загрузите папку `server/` в репозиторий
3. **НЕ загружайте файл `serviceAccountKey.json`!**

### Шаг 4: Создайте Web Service на Render

1. В Render Dashboard нажмите **New +** → **Web Service**
2. Подключите ваш GitHub репозиторий
3. Настройте параметры:
   - **Name**: `panic-button-server` (или любое другое)
   - **Region**: выберите ближайший регион
   - **Branch**: `main`
   - **Root Directory**: `server` (если загрузили всю папку)
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: выберите **Free** (бесплатный)

### Шаг 5: Добавьте Service Account Key как Secret File

1. В настройках вашего Web Service найдите секцию **Environment**
2. Нажмите **Add Secret File**
3. Настройте:
   - **Filename**: `serviceAccountKey.json`
   - **Contents**: Скопируйте содержимое вашего файла `serviceAccountKey.json`
4. Нажмите **Save**

### Шаг 6: Deploy

1. Нажмите **Create Web Service** или **Manual Deploy**
2. Дождитесь завершения деплоя (2-5 минут)
3. После успешного деплоя вы увидите URL вашего сервера:
   ```
   https://panic-button-server-xxxx.onrender.com
   ```

### Шаг 7: Проверка работы

Откройте URL вашего сервера в браузере. Вы должны увидеть:

```json
{
  "status": "Panic Button Server Running",
  "timestamp": "2024-01-...",
  "uptime": 123.45
}
```

## Важные замечания

### Бесплатный план Render

- ✅ Бесплатно навсегда
- ✅ 750 часов работы в месяц
- ⚠️ Сервер засыпает после 15 минут неактивности
- ⚠️ Время "холодного старта" ~30 секунд

### Как избежать засыпания (опционально)

Используйте сервис вроде [UptimeRobot](https://uptimerobot.com/) чтобы пинговать ваш сервер каждые 5 минут:

1. Создайте аккаунт на UptimeRobot (бесплатно)
2. Добавьте новый монитор:
   - **Monitor Type**: HTTP(s)
   - **URL**: `https://ваш-сервер.onrender.com/health`
   - **Monitoring Interval**: 5 minutes
3. Сервер будет всегда активен!

## Логи и отладка

Чтобы посмотреть логи сервера:

1. Откройте ваш Web Service в Render Dashboard
2. Перейдите на вкладку **Logs**
3. Вы увидите все сообщения в реальном времени

## Что делать если что-то не работает

### Ошибка при деплое
- Проверьте, что `serviceAccountKey.json` добавлен как Secret File
- Убедитесь, что команды `npm install` и `npm start` правильные

### Уведомления не приходят
- Проверьте логи сервера
- Убедитесь, что Firebase Database URL правильный
- Проверьте, что в консоли есть сообщения о получении изменений

### Сервер падает
- Проверьте логи
- Убедитесь, что используете Node.js 18.x
- Проверьте формат `serviceAccountKey.json`

## Стоимость

**БЕСПЛАТНО** - Render предоставляет 750 часов в месяц бесплатно, чего достаточно для этого сервера.

Если нужна постоянная работа без засыпания - платный план от $7/месяц.
