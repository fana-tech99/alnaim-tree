# ربط الشجرة بجدول Google (مرة واحدة، نحو ٥ دقائق)

الطريقة نفسها المستخدمة في FocusBack.

1. افتح https://sheets.new وسمِّ الجدول **شجرة آل نعيم**.
2. من **Extensions ← Apps Script** احذف الموجود، وألصق محتوى `sheet/Code.gs` كاملًا.
3. في السطر `const ADMIN = "";` اكتب رمز المشرف بين علامتي التنصيص (٨ خانات أو أكثر)، ثم **Save**. اكتبه هناك فقط، ولا تضعه في GitHub. اترك سطر `FAMILY` كما هو.
4. **Deploy ← New deployment ← Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
   - **Deploy** ثم **Authorize access**. يطلب الإذن للجدول ولـ Drive لأن الصور تُحفظ في مجلد باسم «صور شجرة آل نعيم».
5. انسخ رابط **Web app URL** (ينتهي بـ `/exec`) وضعه في `config.js` بين علامتي التنصيص.

بعدها يظهر زر **دخول المشرف** في الموقع. من يدخل بالرمز يضيف ويعدّل ويرفع الصور، وبقية الزوار يرسلون مقترحات.

إذا غيّرت `Code.gs` لاحقًا: Deploy ← Manage deployments ← edit ← Version: New version ← Deploy، ويبقى الرابط نفسه.
