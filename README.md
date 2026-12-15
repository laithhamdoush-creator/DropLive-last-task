# DropLive - منصة مشاركة ملفات بالزمن الحقيقي

المشروع من تنفيذ: [Laith Thaaer Hamdoush]

## فكرة المشروع

DropLive منصة بسيطة لرفع الصور ومشاركتها. لما أي مستخدم يرفع ملف أو يعدّله أو يحذفه، بتتحدث الصفحة عند كل المتصفحات المفتوحة فوراً بدون إعادة تحميل، وبيظهر كمان عدد المتصلين حالياً.

## أجزاء المشروع

1. **رفع وتخزين الملفات:** Multer لاستقبال الملف والتحقق منه، ثم الرفع إلى Cloudinary، وحفظ `secure_url` و `public_id` في MongoDB.
2. **التكامل الخارجي:** Axios مع Public API (ZenQuotes). مع كل ملف جديد بنجيب اقتباس عشوائي وبنخزنه في الحقل `extraData` وبيظهر على بطاقة الملف.
3. **الزمن الحقيقي:** Socket.IO مربوط مع سيرفر HTTP تبع Express.
4. **الواجهة الأمامية:** صفحة HTML و CSS و JS بسيطة داخل مجلد `public/`، تم توليدها باستخدام أداة ذكاء اصطناعي (Claude) حسب متطلبات التاسك.

## التقنيات

Node.js, Express, MongoDB (Mongoose), Multer, Cloudinary, Socket.IO, Axios, dotenv, cors

## طريقة التشغيل

1. تثبيت الحزم:

```bash
npm install
```

2. إنشاء ملف `.env` (انسخه من `.env.example`) وتعبئة القيم:

```
PORT=3000
MONGO_URI=رابط_قاعدة_البيانات
CLOUDINARY_CLOUD_NAME=اسم_الحساب
CLOUDINARY_API_KEY=المفتاح
CLOUDINARY_API_SECRET=السر
```

قيم Cloudinary بتلاقيها في حسابك على cloudinary.com من لوحة التحكم (Dashboard).

3. تشغيل السيرفر:

```bash
npm run dev
```

4. افتح `http://localhost:3000`. جرّب تفتح الصفحة في تبويبين وارفع ملف من واحد، وشوف التحديث بالثاني.

## مسارات الـ API

| الطريقة | المسار | الوظيفة |
|---|---|---|
| GET | `/api/items` | عرض كل العناصر |
| GET | `/api/items/:id` | عرض عنصر واحد |
| POST | `/api/items` | رفع ملف جديد (form-data: `title`, `description`, `file`) |
| PUT | `/api/items/:id` | تعديل العنوان والوصف، أو رفع ملف جديد (بيتحذف القديم من Cloudinary) |
| DELETE | `/api/items/:id` | حذف العنصر من قاعدة البيانات ومن Cloudinary |

شروط الملف: الأنواع المسموحة `jpeg` و `png` و `webp`، والحد الأقصى 5MB.

## أحداث Socket.IO

| الحدث | متى بيصير | البيانات |
|---|---|---|
| `online_users` | لما مستخدم يتصل أو يقطع | عدد المتصلين |
| `item_created` | بعد رفع ملف جديد | العنصر كامل |
| `item_updated` | بعد التعديل | العنصر كامل |
| `item_deleted` | بعد الحذف | `{ id }` |

## ملاحظات على التنفيذ

- الملف بيترفع لـ Cloudinary أولاً، وإذا فشل حفظه بقاعدة البيانات بنحذفه من Cloudinary حتى ما يضل ملف يتيم.
- عند تحديث الملف بنحذف القديم بعد ما نتأكد إن الجديد انحفظ.
- إذا الـ API العام (الاقتباسات) ما اشتغل بنستخدم اقتباس احتياطي، فالرفع ما بيفشل بسببه.
- الواجهة بتعتمد على `escapeHtml` لمنع حقن الأكواد في العنوان والوصف.

## هيكلية المشروع

```
droplive/
├── src/
│   ├── config/          db.js, cloudinary.js, socket.js
│   ├── middlewares/     upload.js, errorHandler.js
│   ├── models/          Item.js
│   ├── controllers/     itemController.js
│   ├── routes/          itemRoutes.js
│   └── services/        integrationService.js
├── public/              index.html, app.js, style.css
├── server.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

اقتباسات الصفحة من ZenQuotes API (zenquotes.io).
