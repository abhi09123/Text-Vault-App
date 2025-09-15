# Text Vault App - Website Sitemap

## 🌐 **Main Website Structure**

### **Public Pages** (No Authentication Required)

#### **🏠 Landing & Marketing**
- `/` - **Homepage** - Main landing page with features overview
- `/home` - **Landing Page** - Explicit route to landing page
- `/pricing` - **Pricing Plans** - Free vs Pro plan comparison with payment options

#### **🔐 Authentication**
- `/auth` - **Login/Signup** - User authentication with email/password

#### **📞 Support & Information**
- `/support` - **Support Center** - Help resources and FAQ
- `/help` - **Help Documentation** - User guides and tutorials
- `/contact` - **Contact Us** - Contact form and support information

#### **⚖️ Legal & Policies**
- `/privacy-policy` - **Privacy Policy** - Data handling and privacy terms
- `/terms-of-service` - **Terms of Service** - Usage terms and conditions
- `/cookie-policy` - **Cookie Policy** - Cookie usage information
- `/data-deletion` - **Data Deletion Policy** - Account and data deletion procedures

#### **💳 Payment & Success**
- `/paddle-success` - **Payment Success** - Post-payment confirmation and Pro activation

---

### **Protected Pages** (Authentication Required)

#### **📊 User Dashboard**
- `/dashboard` - **Main Dashboard** - User's capture management interface
  - View all saved captures
  - Search and filter functionality
  - Folder organization
  - Export options (Pro)
  - Account settings

#### **📱 Mobile Features**
- `/capture` - **Web Share Target** - Mobile share-to-save functionality
  - Receives shared content from mobile apps
  - Quick capture interface
  - Auto-tagging and organization

#### **🔄 Session Management**
- `/logout-and-redirect` - **Session Sync** - Cross-platform session synchronization

---

### **Dynamic/Special Pages**

#### **🔗 Public Sharing**
- `/share/:publicId` - **Public Capture View** - Publicly shared captures (when enabled)

#### **🛠️ Admin & Development**
- `/admin` - **Admin Dashboard** - Administrative interface (restricted access)
- `/test-web-share` - **Web Share Testing** - Development testing page

---

## 🗺️ **Site Navigation Flow**

### **New User Journey**
1. **Landing Page** (`/`) → Features overview
2. **Pricing** (`/pricing`) → Plan comparison
3. **Authentication** (`/auth`) → Account creation
4. **Dashboard** (`/dashboard`) → Start using the app

### **Existing User Journey**
1. **Landing Page** (`/`) → Auto-redirect to dashboard if logged in
2. **Dashboard** (`/dashboard`) → Main app interface
3. **Mobile Share** (`/capture`) → Quick capture from mobile apps

### **Support Journey**
1. **Help** (`/help`) → User documentation
2. **Support** (`/support`) → FAQ and troubleshooting
3. **Contact** (`/contact`) → Direct support contact

---

## 📱 **Mobile App Features**

### **PWA (Progressive Web App)**
- Installable on mobile devices
- Offline functionality
- Push notifications (future)
- Native app-like experience

### **Web Share Target API**
- Share from any mobile app directly to Text Vault
- Automatic content processing and tagging
- Seamless integration with mobile workflow

---

## 🔧 **Technical Pages**

### **SEO & Discovery**
- `sitemap.xml` - Search engine sitemap
- `robots.txt` - Search engine crawling instructions
- `manifest.json` - PWA configuration

### **Error Handling**
- `404` - Page not found (redirects to homepage)
- Network error pages with retry functionality
- Session expired handling with re-authentication

---

## 🎯 **Key Features by Page**

### **Homepage (`/`)**
- Hero section with value proposition
- Feature highlights
- Social proof and testimonials
- Call-to-action buttons

### **Pricing (`/pricing`)**
- Free vs Pro plan comparison
- Feature matrix
- Payment integration (Paddle)
- Trial activation
- Billing cycle toggle (monthly/yearly)

### **Dashboard (`/dashboard`)**
- Capture management
- Search and filtering
- Folder organization
- Export functionality
- Account settings
- Usage statistics

### **Mobile Capture (`/capture`)**
- Quick text input
- Voice recording (Pro)
- Auto-tagging
- Instant save to dashboard

---

## 🔒 **Security & Privacy**

### **Authentication Flow**
- Email/password authentication via Supabase
- Session management and refresh tokens
- Cross-device session synchronization

### **Data Protection**
- Row Level Security (RLS) policies
- Encrypted data transmission
- GDPR compliance
- User data deletion options

---

## 📊 **Analytics & Tracking**

### **User Journey Tracking**
- Page views and navigation patterns
- Feature usage analytics
- Conversion funnel analysis
- User engagement metrics

### **Performance Monitoring**
- Page load times
- API response times
- Error tracking and reporting
- Mobile performance optimization

---

**Last Updated**: January 27, 2025  
**Total Pages**: 15+ public pages, 3+ protected pages  
**Mobile Optimized**: ✅ All pages responsive  
**PWA Ready**: ✅ Installable mobile app experience