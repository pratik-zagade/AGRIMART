AGRIMART AI — COMPLETE COLLEGE MINI-PROJECT
============================================

IMPORTANT: This is a full-stack local college demo, not a live commercial marketplace.
It has a Node.js/Express backend, persistent JSON database, login/register, role-based seller listing, product image upload, cart, order enquiry and admin dashboard.

1) REQUIRED SOFTWARE
- Node.js LTS installed
- Visual Studio Code
- Internet connection for remote Unsplash photos and Google Fonts (the app itself runs locally)

2) OPEN PROJECT
- Extract AgriMart-AI-Full-Project.zip
- In VS Code choose File > Open Folder
- Select the extracted AgriMart-AI-Full-Project folder
- Open Terminal > New Terminal

3) INSTALL PACKAGES
Run:
npm install

4) CONFIGURE ADMIN
- In VS Code, copy .env.example and rename the copy to .env
- Default demo admin values:
  Email: admin@agrimart.in
  Password: Admin@12345
- You can keep these for your college demo. Change JWT_SECRET to a long random value.
- Never publish real credentials to GitHub.

5) START WEBSITE
Run:
npm start

Terminal should show:
AgriMart AI is running at http://localhost:3000

Open this in browser:
http://localhost:3000

Do NOT use Live Server for this full-stack version. Run with npm start.

6) DEMO FLOW
A. Register a new account and choose:
   - Farmer (to list fruits, vegetables, grains)
   - Fertilizer Shop Owner (to list fertilizers / seeds)
   - Customer (to browse and create order enquiry)
B. Login as Farmer or Shop Owner.
C. Go to Sell with us, fill product details, choose an image, then Publish.
D. Your uploaded image is saved in the /uploads folder and the product is saved in /data/database.json.
E. Add items to cart. Login as a customer and submit order enquiry.
F. Click Admin dashboard and login with the admin credentials above.
G. Admin can view users/products/orders and delete product listings.

7) PROJECT STRUCTURE
server.js              Express backend and API routes
public/index.html      Website layout
public/style.css       Responsive styling
public/app.js          Frontend logic
data/database.json     Local persistent data (created automatically)
uploads/               Seller-uploaded product photos
.env.example           Admin and server configuration template

8) FEATURES
- Responsive professional marketplace layout
- Real farm / product photography loaded from Unsplash URLs
- Fruits, vegetables, grains, fertilizers and seeds categories
- Search and price sorting
- Customer / Farmer / Fertilizer Shop Owner registration and login
- Password hashing with bcryptjs
- JWT-based login session
- Seller product creation with local image upload
- Seller can delete own products; admin can delete any product
- Cart and order enquiry saved to local database
- Admin dashboard for summary, orders and product management

9) LIMITATIONS / HONEST PROJECT NOTES
- Database is a local JSON file to keep setup simple for tomorrow's college demo. It is not MongoDB.
- Uploaded images are stored locally in /uploads.
- Demo admin credentials are in .env. Keep .env private.
- Unsplash photos are remote demonstration photography; an internet connection is needed to load them.
- No online payment gateway, shipping provider, OTP verification or production deployment setup is included.
- For real public deployment, use MongoDB or another database, secure environment secrets, HTTPS, cloud image storage, rate limiting and production-grade validation.

If npm install gives an error:
1. Check Node.js is installed: node -v
2. Check npm is installed: npm -v
3. Run npm install again in the folder that contains package.json.
