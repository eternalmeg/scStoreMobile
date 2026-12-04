<p align="center">
  <img src="assets/etm-icon.png" alt="SC Store application logo - ETM Service" width="160">
</p>

# SC Store

**Version 1.0.1 · Android · React Native (October 2026) exam project at SoftUni**

SC Store is a mobile shopping application for computer hardware and electronics.Browse a searchable catalog,manage a persistent shopping cart,place cash-on-delivery orders,and share product reviews with photos.The app connects to a real REST API and includes profile editing,avatars,and camera and gallery access.

<a id="section-android-apk-download"></a>

## Android APK Download

**[Download APK v1.0.1](https://github.com/eternalmeg/scStoreMobile/releases/download/v1.0.1/scStore-v1.0.1.apk)** · [Release page](https://github.com/eternalmeg/scStoreMobile/releases/tag/v1.0.1)

Download or scan the QR code, open the APK and follow Android's installation prompts. The app runs **without Expo Go or Metro**; API features require internet access.

<p>
  <a href="https://github.com/eternalmeg/scStoreMobile/releases/download/v1.0.1/scStore-v1.0.1.apk">
    <img src="docs/images/scStore-v1.0.1-QR.png" alt="QR code for the SC Store v1.0.1 Android APK download" width="245">
  </a>
</p>

<a id="section-screenshots"></a>

## Screenshots

<table width="100%">
  <tr>
    <td width="33%" align="center" valign="top">
      <a href="docs/images/catalog.png"><img src="docs/images/catalog.png" alt="SC Store catalog" width="220"></a><br>
      <strong>Catalog</strong>
    </td>
    <td width="33%" align="center" valign="top">
      <a href="docs/images/product-details.png"><img src="docs/images/product-details.png" alt="Product details" width="220"></a><br>
      <strong>Product Details</strong>
    </td>
    <td width="33%" align="center" valign="top">
      <a href="docs/images/product-actions.png"><img src="docs/images/product-actions.png" alt="Product review actions" width="220"></a><br>
      <strong>Create Review &amp; Add to Cart</strong>
    </td>
  </tr>
  <tr>
    <td width="33%" align="center" valign="top">
      <a href="docs/images/write-review.png"><img src="docs/images/write-review.png" alt="Write a product review" width="220"></a><br>
      <strong>Write a Review</strong>
    </td>
    <td width="33%" align="center" valign="top">
      <a href="docs/images/reviews.png"><img src="docs/images/reviews.png" alt="Product reviews" width="220"></a><br>
      <strong>Reviews</strong>
    </td>
    <td width="33%" align="center" valign="top">
      <a href="docs/images/image-picker.png"><img src="docs/images/image-picker.png" alt="Camera and gallery selection" width="220"></a><br>
      <strong>Native Image Picker</strong>
    </td>
  </tr>
  <tr>
    <td width="33%" align="center" valign="top">
      <a href="docs/images/cart.png"><img src="docs/images/cart.png" alt="Shopping cart" width="220"></a><br>
      <strong>Cart</strong>
    </td>
    <td width="33%" align="center" valign="top">
      <a href="docs/images/checkout.png"><img src="docs/images/checkout.png" alt="Order checkout" width="220"></a><br>
      <strong>Checkout</strong>
    </td>
    <td width="33%" align="center" valign="top">
      <a href="docs/images/edit-profile.png"><img src="docs/images/edit-profile.png" alt="Edit user profile" width="220"></a><br>
      <strong>Edit Profile</strong>
    </td>
  </tr>
</table>

## Table of Contents

[APK Download](#section-android-apk-download) · [Screenshots](#section-screenshots) · [Technology Stack](#section-technology-stack) · [Getting Started](#section-getting-started) · [Functional Guide](#section-functional-guide) · [Author](#section-author-and-project-information)

<a id="section-technology-stack"></a>

## Technology Stack

| Area | Technologies |
| --- | --- |
| Mobile | JavaScript, React 19.3.0, React Native 0.88.1, Expo SDK 58, Expo Router, React Context |
| Device and storage | Expo ImagePicker, FileSystem, SecureStore, AsyncStorage |
| API and database | Node.js, Express, Mongoose, MongoDB Atlas, JWT, bcrypt |
| Images and distribution | Cloudinary, EAS Build, Android APK, GitHub Releases |

<a id="section-getting-started"></a>

## Getting Started

**Prerequisites:** Git, npm, Node.js 24.x (24.3.0+) and Expo Go compatible with SDK 58.

Clone and install:

```bash
git clone https://github.com/eternalmeg/scStoreMobile.git
cd scStoreMobile
npm ci
```

Create `.env` next to `package.json`, using the API URL from [eas.json](eas.json):

```dotenv
EXPO_PUBLIC_API_URL=https://scstorereact.onrender.com/api
```

No local backend or database installation is required.

Start in LAN mode, then scan the terminal QR code in Expo Go on the same Wi-Fi network:

```bash
npm start
```

Alternatively, for an emulator or USB-connected device with ADB reverse configured:

```bash
npx expo start --localhost
```

Press `a` in the terminal to open on Android.

<a id="section-functional-guide"></a>

## Functional Guide

Expand a section to read it.

<a id="guide-1-project-overview"></a>
<details>
<summary><strong>1. Project Overview</strong></summary>

SC Store (scStore) is an e-commerce app for computer hardware and electronics. Version 1.0.1 uses Android version code 2. Features include product browsing, persistent carts, cash-on-delivery orders, photo reviews and profile editing.

</details>

<a id="guide-2-user-access-and-permissions"></a>
<details>
<summary><strong>2. User Access &amp; Permissions</strong></summary>

Guests can access Login and Register only. Shopping and profile routes require authentication, including direct routes.

Users can shop, edit their profile and create reviews. Only authors can edit or delete their reviews, enforced by the app and API. There is no mobile administration panel.

</details>

<a id="guide-3-authentication-and-session-handling"></a>
<details>
<summary><strong>3. Authentication &amp; Session Handling</strong></summary>

Startup verifies the saved token through `GET /auth/users/me` before showing protected content. Login and registration establish a verified session and open Catalog; logout clears the local session.

SecureStore persists the token, never passwords. Profile data is fetched after restart and on returning to the foreground. Invalid or expired tokens during these checks clear the session; temporary restoration failures preserve it and offer retry. JWTs last 24 hours, with no refresh-token mechanism. Logout does not revoke the server token.

</details>

<a id="guide-4-navigation-structure"></a>
<details>
<summary><strong>4. Navigation Structure</strong></summary>

| Tab | Purpose |
| --- | --- |
| Catalog | Browse products, details and reviews; create or edit a review. |
| Cart | Manage selected products and proceed to checkout. |
| Profile | View or edit personal information and log out. |

Expo Router uses protected Tabs with a Stack per tab. Product routes use `productId`; optional `reviewId` enables review editing.

```text
Root Stack
  Login (/)
  Register (/register)
  Protected Tabs
    Catalog Stack (/catalog)
      Catalog
      Product details (/[productId])
      Reviews (/[productId]/reviews)
      Review form (/[productId]/review-form)
    Cart Stack (/cart)
      Cart
      Checkout (/checkout)
    Profile Stack (/profile)
      Profile
      Edit profile (/edit)
```

Nested paths are relative to their tab; the protected group is absent from URLs. Photo previews are Modals.

</details>

<a id="guide-5-list-to-details-flow"></a>
<details>
<summary><strong>5. List → Details Flow</strong></summary>

Catalog uses a two-column FlatList with images, brand/model and euro prices. Products load in pages of 20, with pull-to-refresh. Search, categories and price sorting run on the server; search has a 300 ms debounce.

Selecting a card passes `productId` to `/catalog/[productId]` and loads `GET /devices/:productId`. Details show a gallery, specifications and reviews with ratings/count. Users can open all reviews or write one even when none exist. Out-of-stock products cannot be added to Cart.

</details>

<a id="guide-6-data-source-and-backend"></a>
<details>
<summary><strong>6. Data Source &amp; Backend</strong></summary>

| Layer | Technology |
| --- | --- |
| Mobile | React Native, Expo SDK 58, Expo Router, JavaScript, React Context |
| API | Node.js, Express, JWT, Mongoose |
| Database | MongoDB Atlas |
| Images | Cloudinary |
| Local storage | SecureStore for access tokens; AsyncStorage for per-account carts |

The REST API is hosted on Render. Requests use `expo/fetch`, JSON and Bearer tokens; passwords are hashed with bcrypt. Photos upload to Cloudinary using FormData, and their URLs are saved through the API.

</details>

<a id="guide-7-data-operations-crud"></a>
<details>
<summary><strong>7. Data Operations (CRUD)</strong></summary>

API paths are relative to `/api`.

| Operation / screen | Method and endpoint |
| --- | --- |
| Catalog | `GET /devices/catalog` |
| Product details and reviews | `GET /devices/:productId` |
| Current user / session | `GET /auth/users/me` |
| Edit profile | `GET /auth/profile` |
| Own reviews for editing | `GET /reviews/userReviews` |
| Registration | `POST /auth/register` |
| Login | `POST /auth/login` |
| Create review | `POST /reviews` |
| Edit review | `PUT /reviews/:reviewId` |
| Delete review | `DELETE /reviews/:reviewId` |
| Update profile | `PUT /auth/users/update` |
| Place order | `POST /cart/checkout` |

Review changes refresh the list, average rating and count; deletion requires confirmation. Profile saves update AuthContext.

Cart CRUD is local and persisted per account: add products, change quantities and remove items. Checkout sends product IDs, quantities and delivery details; the server checks stock and calculates prices. Purchased quantities leave the cart only after confirmation. Mobile order history/editing/cancellation are not implemented.

</details>

<a id="guide-8-forms-and-validation"></a>
<details>
<summary><strong>8. Forms &amp; Validation</strong></summary>

Forms: Login, Register, EditProfile, ReviewForm (create/edit) and Checkout. They validate input, show errors, block repeat submissions and retain values after failure.

Non-text controls include category buttons, a sorting Picker, star ratings, quantity controls and photo actions. Cash on delivery is fixed; bank transfer is disabled.

Scrollable forms use `KeyboardAvoidingView` with `behavior="padding"`. `SafeAreaProvider`/`SafeAreaView` handle system insets; the root `expo-status-bar` uses `style="dark"`.

</details>

<a id="guide-9-list-all-forms-in-the-application"></a>
<details>
<summary><strong>9. List all forms in the application</strong></summary>

| Form / field | Client-side validation |
| --- | --- |
| Login: email, password | Both required; email is trimmed. |
| Register: first and last name | Required; 2–20 characters after trimming. |
| Register: email | Required; valid email syntax using validator. |
| Register: phone | 9–15 digits, optionally preceded by +. |
| Register: password | At least 4 characters; not whitespace only. |
| Register: confirm password | Must exactly match the password. |
| EditProfile: names | 2–20 characters after trimming. |
| EditProfile: phone | If changed, 9–15 digits with optional leading +. |
| EditProfile: email | Read-only; not sent in the update. |
| ReviewForm: rating | Required; 1–5 stars. |
| ReviewForm: comment | At least 3 characters after trimming. |
| ReviewForm: photo | Optional; JPEG, PNG or WebP; up to 10 MiB. |
| Checkout: full name, city | 2–100 characters each after trimming. |
| Checkout: phone | 9–15 digits, optionally preceded by +. |
| Checkout: address | 5–300 characters after trimming. |
| Checkout: payment | Cash on delivery only. |

All submitted data is also validated by the backend.

</details>

<a id="guide-10-native-device-features"></a>
<details>
<summary><strong>10. Native Device Features</strong></summary>

`expo-image-picker` provides camera/gallery selection for avatars and review photos. Users can preview, replace or remove one image; avatars support square cropping. Camera permission is requested at runtime. If denied, the app provides feedback and offers access to system settings when appropriate. Cancelling image selection preserves the current image.

Files use `expo-file-system`; uploads happen on Save/Post review. Review photo Modals close with Close or Android Back.

</details>

<a id="guide-11-typical-user-flow"></a>
<details>
<summary><strong>11. Typical User Flow</strong></summary>

1. Log in/register, or restore a saved session.
2. Browse Catalog, open a product and add it to Cart.
3. Adjust quantities, open Checkout and enter delivery details; name and phone are prefilled.
4. Place a cash-on-delivery order. The server checks stock and creates the order transactionally; confirmation shows its ID/total and clears purchased quantities.

From the Product Details screen, select Write a review, choose a rating, enter a comment and optionally attach a photo. Submit the review to refresh the list. Users can edit or delete their own reviews, with confirmation required for deletion.

</details>

<a id="guide-12-error-and-edge-case-handling"></a>
<details>
<summary><strong>12. Error &amp; Edge Case Handling</strong></summary>

Screens provide loading, error, retry and empty states. Failed pagination keeps loaded products; invalid route IDs and review ownership/product mismatches are rejected.

Failed forms, uploads and orders preserve entered data and the cart. If a confirmed order's cart cleanup fails, it can be retried separately. Missing product images and review authors have fallbacks.

</details>

<a id="section-author-and-project-information"></a>

## Author and Project Information

[eternalmeg](https://github.com/eternalmeg) · React Native (October 2026) exam project at SoftUni<br>
[Repository](https://github.com/eternalmeg/scStoreMobile) · [Commit history](https://github.com/eternalmeg/scStoreMobile/commits/master) · [MIT License](LICENSE)
