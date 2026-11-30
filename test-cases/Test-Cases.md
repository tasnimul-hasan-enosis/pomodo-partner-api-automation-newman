# Pomodo Cloud test cases - Partner API (City Hive inventory integration)

## Prerequisite Test Data

Source: `City Hive Integration - Inventory API Requirements.docx` and `Queries - City Hive Integration - Inventory API.docx`. This section is setup guidance, not test cases (it has no `###` case headings, so it does not affect case serials). The cases below must not rely on data that already exists in the environment. Create the data below on QA before Group 03, in this order. All names carry the `QA` suffix so they never collide with business data. The way to create the data (UI, seeding or database) is still open (TD-01); until it is decided, the cases that need it stay skipped.

Order of preparation: PRE-0 accounts and partner -> PRE-1 API keys -> PRE-2 products and stores. Secrets are never written in this file; they come from `.env` (see `.env.example`).

#### PRE-0 Accounts and partner

Role: Super User / Tech User.

| Item          | Value                                                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Tech User     | QA alias `TECH_USER` with access to Tech User Config                                                                            |
| Merchant User | QA alias `MERCHANT_USER` for the QA retailer (read-only API Info)                                                               |
| QA retailer A | The retailer used by most cases; at least one location. Assumption A-01: one retailer-level key covers all its locations        |
| QA retailer B | A second retailer with its own key (isolation case 40)                                                                          |
| Partner       | **City Hive** is offered in the Add Partner dropdown on Tech User Config > API                                                  |
| Endpoint      | `GET /api/v1/partners/inventory` on `https://qa.pomodocloud.com` (confirm the API host; the requirements only say `<api-host>`) |

#### PRE-1 API keys

Tech User generates the keys in Tech User Config > API and stores them in `.env`.

| Key                                 | How to create                                                                  | Used by        |
| ----------------------------------- | ------------------------------------------------------------------------------ | -------------- |
| `API_KEY_A`                         | City Hive added, Enabled, Inventory checked, key generated (retailer A)        | most API cases |
| `API_KEY_B`                         | The same for retailer B                                                        | 40             |
| `API_KEY_REVOKED`                   | Generate a key, copy it, then **Revoke** it                                    | 33             |
| `API_KEY_PARTNER_DISABLED`          | Key whose partner toggle is then switched to Disabled                          | 35, 38         |
| `API_KEY_ENDPOINT_DISABLED`         | Key whose Inventory checkbox is then unchecked                                 | 36             |
| `API_KEY_PARTNER_GLOBALLY_DISABLED` | Key of a partner that Pomodo disables at platform level (needs support access) | 37             |

#### PRE-2 Products and stores

| Record                              | Value                                                                                           | Used by   |
| ----------------------------------- | ----------------------------------------------------------------------------------------------- | --------- |
| QA product without tax group        | Active product of retailer A with no tax group (`NO_TAX_PRODUCT_ID`)                            | 25        |
| QA product with flat tax            | Product with a flat-amount tax                                                                  | 26        |
| QA shared product                   | Active product with at least two price levels (`SHARED_PRODUCT_ID`, `EXPECTED_PRICE_LEVEL_IDS`) | 28, 53-56 |
| QA inactive product                 | Product set inactive (`INACTIVE_PRODUCT_ID`)                                                    | 29        |
| QA product with quantity 0 or below | Product with on-hand quantity 0 or negative (`NON_POSITIVE_QTY_PRODUCT_ID`)                     | 30        |
| QA product only in retailer B       | Product that exists only for retailer B (`RETAILER_B_ONLY_PRODUCT_ID`)                          | 40        |
| QA store with about 5,000 products  | Store with about 5,000 products and a key (`API_KEY_5000`)                                      | 57, 58    |
| QA stores for load                  | 50 (later 100) stores with keys, comma separated in `API_KEYS`                                  | 60, 61    |

Cases that change these records restore them at the end, as stated in the case.

## Group 01 - Tech User Config: API tab

Source: `City Hive Integration - Inventory API Requirements.docx`, section Tech User Config > API tab; answers in `Queries - City Hive Integration - Inventory API.docx` (Q-11). Group precondition: the Partner API admin UI is deployed on QA and the QA Tech User exists (**Prerequisite Test Data**, PRE-0). Each case sets up its own starting state and removes the City Hive partner again at the end.

### 01-PAI-TAB-01 - API tab is visible to a Tech User with an Add Partner control

| Field        | Value                                                     |
| ------------ | --------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`, credentials from `.env`) |
| Environment  | `https://qa.pomodocloud.com`                              |
| Precondition | The Partner API admin UI is deployed (PRE-0).             |

| #   | Steps                                                  | Expected result                                                                      |
| --- | ------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| 1   | Log in as the Tech User and open **Tech User Config**. | Tech User Config opens.                                                              |
| 2   | Click the **API** tab.                                 | The **API** tab opens and shows the partner dropdown and the **Add Partner** button. |

### 02-PAI-TAB-02 - City Hive can be added as a partner

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`, credentials from `.env`)                                                                   |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                              | Expected result                                                                 |
| --- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User and open **Tech User Config**, then click the **API** tab. | The **API** tab opens with the partner dropdown and the **Add Partner** button. |
| 2   | Open the partner dropdown.                                                         | **City Hive** is listed.                                                        |
| 3   | Select **City Hive** in the partner dropdown and click **Add Partner**.            | A **City Hive** partner panel appears.                                          |
| 4   | Click **Remove Partner** and confirm (restores the starting state).                | The City Hive panel is removed.                                                 |

### 03-PAI-TAB-03 - A newly added partner is disabled by default

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`, credentials from `.env`)                                                                   |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                              | Expected result                                                                 |
| --- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User and open **Tech User Config**, then click the **API** tab. | The **API** tab opens with the partner dropdown and the **Add Partner** button. |
| 2   | Select **City Hive** in the partner dropdown and click **Add Partner**.            | A **City Hive** partner panel appears.                                          |
| 3   | Read the Enabled/Disabled toggle of the City Hive panel.                           | The toggle is Off (Disabled).                                                   |
| 4   | Click **Remove Partner** and confirm (restores the starting state).                | The City Hive panel is removed.                                                 |

### 04-PAI-TAB-04 - Partner can be enabled and disabled with the toggle

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`, credentials from `.env`)                                                                   |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                              | Expected result                                                                 |
| --- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User and open **Tech User Config**, then click the **API** tab. | The **API** tab opens with the partner dropdown and the **Add Partner** button. |
| 2   | Select **City Hive** in the partner dropdown and click **Add Partner**.            | A **City Hive** partner panel appears.                                          |
| 3   | Switch the toggle on.                                                              | The panel shows Enabled.                                                        |
| 4   | Reload the page and open the **API** tab again.                                    | The panel still shows Enabled.                                                  |
| 5   | Switch the toggle off.                                                             | The panel shows Disabled.                                                       |
| 6   | Click **Remove Partner** and confirm (restores the starting state).                | The City Hive panel is removed.                                                 |

### 05-PAI-TAB-05 - Only Inventory is selectable under Enabled Endpoints

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`, credentials from `.env`)                                                                   |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                              | Expected result                                                                 |
| --- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User and open **Tech User Config**, then click the **API** tab. | The **API** tab opens with the partner dropdown and the **Add Partner** button. |
| 2   | Select **City Hive** in the partner dropdown and click **Add Partner**.            | A **City Hive** partner panel appears.                                          |
| 3   | Look at **Enabled Endpoints** in the City Hive panel.                              | Inventory, Customers and Transactions are listed.                               |
| 4   | Try to change the **Inventory** checkbox.                                          | The Inventory checkbox can be changed.                                          |
| 5   | Try to change the **Customers** and **Transactions** checkboxes.                   | Both are disabled and marked "coming soon".                                     |
| 6   | Click **Remove Partner** and confirm (restores the starting state).                | The City Hive panel is removed.                                                 |

### 06-PAI-TAB-06 - Remove Partner asks for confirmation and removes the panel only when confirmed

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`, credentials from `.env`)                                                                   |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                              | Expected result                                                                 |
| --- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User and open **Tech User Config**, then click the **API** tab. | The **API** tab opens with the partner dropdown and the **Add Partner** button. |
| 2   | Select **City Hive** in the partner dropdown and click **Add Partner**.            | A **City Hive** partner panel appears.                                          |
| 3   | Click **Remove Partner** and choose **Cancel** in the confirmation dialog.         | The dialog closes and the City Hive panel is still shown.                       |
| 4   | Click **Remove Partner** again and confirm.                                        | The City Hive panel is removed.                                                 |

### 07-PAI-TAB-07 - Inventory settings controls behave as specified

| Field        | Value                                                                                                                                                                                                     |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`, credentials from `.env`)                                                                                                                                                 |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                              |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. Pending Q-11: the meaning of the inventory settings is still to be confirmed. |

| #   | Steps                                                                              | Expected result                                                                 |
| --- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User and open **Tech User Config**, then click the **API** tab. | The **API** tab opens with the partner dropdown and the **Add Partner** button. |
| 2   | Select **City Hive** in the partner dropdown and click **Add Partner**.            | A **City Hive** partner panel appears.                                          |
| 3   | Locate the inventory settings in the City Hive panel.                              | The inventory settings are shown (content to be confirmed in Q-11).             |
| 4   | Change each setting and save.                                                      | The change is saved (expected values to be confirmed in Q-11).                  |
| 5   | Reload the page and open the **API** tab.                                          | The saved settings are kept.                                                    |
| 6   | Click **Remove Partner** and confirm (restores the starting state).                | The City Hive panel is removed.                                                 |

### 08-PAI-KEY-01 - Generate Key shows a masked key and creation date

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`, credentials from `.env`)                                                                   |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                              | Expected result                                                                           |
| --- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User and open **Tech User Config**, then click the **API** tab. | The **API** tab opens with the partner dropdown and the **Add Partner** button.           |
| 2   | Select **City Hive** in the partner dropdown and click **Add Partner**.            | A **City Hive** partner panel appears.                                                    |
| 3   | In the City Hive panel, click **Generate Key**.                                    | A key is shown masked, with its creation date.                                            |
| 4   | Check the buttons in the panel.                                                    | **Show**, **Regenerate** and **Revoke** are offered; **Generate Key** is no longer shown. |
| 5   | Click **Remove Partner** and confirm (restores the starting state).                | The City Hive panel is removed.                                                           |

### 09-PAI-KEY-02 - Show reveals the key and it is masked by default

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`, credentials from `.env`)                                                                   |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                              | Expected result                                                                 |
| --- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User and open **Tech User Config**, then click the **API** tab. | The **API** tab opens with the partner dropdown and the **Add Partner** button. |
| 2   | Select **City Hive** in the partner dropdown and click **Add Partner**.            | A **City Hive** partner panel appears.                                          |
| 3   | In the City Hive panel, click **Generate Key**.                                    | A key is shown masked, with its creation date.                                  |
| 4   | Look at the key before clicking anything.                                          | The key is masked.                                                              |
| 5   | Click **Show**.                                                                    | The full key is readable.                                                       |
| 6   | Click **Remove Partner** and confirm (restores the starting state).                | The City Hive panel is removed.                                                 |

### 10-PAI-KEY-03 - Regenerate asks for confirmation and changes the key only when confirmed

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`, credentials from `.env`)                                                                   |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                              | Expected result                                                                 |
| --- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User and open **Tech User Config**, then click the **API** tab. | The **API** tab opens with the partner dropdown and the **Add Partner** button. |
| 2   | Select **City Hive** in the partner dropdown and click **Add Partner**.            | A **City Hive** partner panel appears.                                          |
| 3   | In the City Hive panel, click **Generate Key**.                                    | A key is shown masked, with its creation date.                                  |
| 4   | Click **Show** and note the key.                                                   | The key is readable.                                                            |
| 5   | Click **Regenerate** and choose **Cancel**.                                        | The dialog closes and the key is unchanged.                                     |
| 6   | Click **Regenerate** again and confirm, then click **Show**.                       | A new key is shown that differs from the noted key.                             |
| 7   | Click **Remove Partner** and confirm (restores the starting state).                | The City Hive panel is removed.                                                 |

### 11-PAI-KEY-04 - Revoke asks for confirmation and removes the key only when confirmed

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`, credentials from `.env`)                                                                   |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                              | Expected result                                                                 |
| --- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User and open **Tech User Config**, then click the **API** tab. | The **API** tab opens with the partner dropdown and the **Add Partner** button. |
| 2   | Select **City Hive** in the partner dropdown and click **Add Partner**.            | A **City Hive** partner panel appears.                                          |
| 3   | In the City Hive panel, click **Generate Key**.                                    | A key is shown masked, with its creation date.                                  |
| 4   | Click **Revoke** and choose **Cancel**.                                            | The dialog closes and the key is still shown.                                   |
| 5   | Click **Revoke** again and confirm.                                                | The key is removed and the panel shows **Generate Key** again.                  |
| 6   | Click **Remove Partner** and confirm (restores the starting state).                | The City Hive panel is removed.                                                 |

## Group 02 - Company Details: API Info (Merchant, read-only)

Source: `City Hive Integration - Inventory API Requirements.docx`, section Company Details > Web Info > API Info. Group precondition: a Tech User has configured City Hive for the QA retailer (Group 01, PRE-0 and PRE-1). The Merchant User can only view this fieldset.

### 12-PAI-INF-01 - API Info fieldset sits below Gift Card Info in Company Details > Web Info

| Field        | Value                                                             |
| ------------ | ----------------------------------------------------------------- |
| Role         | Merchant User (QA alias `MERCHANT_USER`, credentials from `.env`) |
| Environment  | `https://qa.pomodocloud.com`                                      |
| Precondition | The Partner API admin UI is deployed (PRE-0).                     |

| #   | Steps                                                     | Expected result                                              |
| --- | --------------------------------------------------------- | ------------------------------------------------------------ |
| 1   | Log in as the Merchant User and open **Company Details**. | Company Details opens.                                       |
| 2   | Click the **Web Info** tab.                               | The Web Info tab opens.                                      |
| 3   | Find the **Gift Card Info** and **API Info** fieldsets.   | The **API Info** fieldset is shown below **Gift Card Info**. |

### 13-PAI-INF-02 - API Info shows partner status, endpoints, masked key and last used

| Field        | Value                                                                                               |
| ------------ | --------------------------------------------------------------------------------------------------- |
| Role         | Merchant User (QA alias `MERCHANT_USER`, credentials from `.env`)                                   |
| Environment  | `https://qa.pomodocloud.com`                                                                        |
| Precondition | A Tech User has added City Hive, enabled it and generated a key for the QA retailer (PRE-0, PRE-1). |

| #   | Steps                                                                | Expected result                                                                            |
| --- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 1   | Log in as the Merchant User and open **Company Details → Web Info**. | The Web Info tab opens.                                                                    |
| 2   | Find the **City Hive** panel in **API Info**.                        | The panel shows the status Enabled.                                                        |
| 3   | Read the endpoints and the key.                                      | The Inventory endpoint is listed and the key is masked with **Show** and **Copy** buttons. |
| 4   | Read the last-used information.                                      | The last-used information is shown.                                                        |

### 14-PAI-INF-03 - API Info is read-only for merchants

| Field        | Value                                                                                               |
| ------------ | --------------------------------------------------------------------------------------------------- |
| Role         | Merchant User (QA alias `MERCHANT_USER`, credentials from `.env`)                                   |
| Environment  | `https://qa.pomodocloud.com`                                                                        |
| Precondition | A Tech User has added City Hive, enabled it and generated a key for the QA retailer (PRE-0, PRE-1). |

| #   | Steps                                                                     | Expected result                                                       |
| --- | ------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 1   | Log in as the Merchant User and open **Company Details → Web Info**.      | The Web Info tab opens.                                               |
| 2   | Look for controls to add, enable, generate, regenerate, revoke or remove. | No such controls exist.                                               |
| 3   | Read the note in the fieldset.                                            | A note tells the merchant to contact support to change the API setup. |

### 15-PAI-INF-04 - Copy button copies the API key to the clipboard

| Field        | Value                                                                                               |
| ------------ | --------------------------------------------------------------------------------------------------- |
| Role         | Merchant User (QA alias `MERCHANT_USER`, credentials from `.env`)                                   |
| Environment  | `https://qa.pomodocloud.com`                                                                        |
| Precondition | A Tech User has added City Hive, enabled it and generated a key for the QA retailer (PRE-0, PRE-1). |

| #   | Steps                                                                | Expected result                       |
| --- | -------------------------------------------------------------------- | ------------------------------------- |
| 1   | Log in as the Merchant User and open **Company Details → Web Info**. | The Web Info tab opens.               |
| 2   | In the **City Hive** panel click **Show**.                           | The full key is readable.             |
| 3   | Click **Copy**, then paste into a text field.                        | The pasted text equals the key shown. |

## Group 03 - Inventory API response contract

Source: `City Hive Integration - Inventory API Requirements.docx`, sections Endpoint and Data mapping; final decisions Q-01 to Q-04, Q-08 and Q-10 in the queries file (path `/api/v1/partners/inventory`, wrapper `{count, products}`, no `location_id`, `cost` always present). Group precondition: **Prerequisite Test Data** PRE-1 and PRE-2. Steps are sent from Postman (see `postman/`).

### 16-PAI-RSP-01 - Valid key returns 200 with a {count, products} wrapper and no location_id

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                       | Expected result                                         |
| --- | --------------------------------------------------------------------------- | ------------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON content type.                       |
| 2   | Read the JSON body.                                                         | The body has a numeric `count` and an array `products`. |
| 3   | Look for `location_id` in the body.                                         | There is no `location_id` property.                     |

### 17-PAI-RSP-02 - count equals the number of products returned

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                       | Expected result           |
| --- | --------------------------------------------------------------------------- | ------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body. |
| 2   | Compare `count` with the number of items in `products`.                     | They are equal.           |

### 18-PAI-RSP-03 - Response is gzip-compressed when requested

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                     | Expected result               |
| --- | --------------------------------------------------------- | ----------------------------- |
| 1   | Send the GET request with header `Accept-Encoding: gzip`. | HTTP 200.                     |
| 2   | Read the response headers.                                | `Content-Encoding` is `gzip`. |

### 19-PAI-FLD-01 - Every product matches the documented schema

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                       | Expected result                                                                                                                                                                                                                                                               |
| --- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                                                                                                                                                                                                                                                     |
| 2   | Validate the body against the JSON schema of the data mapping table.        | Every product has `id`, `item_code`, `description`, `extended_description`, `package_size`, `size`, `manufacturer`, `department`, `category`, `taxes`, `prices`, `cost`, `quantity_on_hand`, `quantity_available`, `active`, `created_at`, `updated_at` with the right types. |

### 20-PAI-FLD-02 - id and item_code are strings (leading zeros preserved)

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                       | Expected result                       |
| --- | --------------------------------------------------------------------------- | ------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.             |
| 2   | Check the type of `id` and `item_code` of every product.                    | Both are JSON strings, never numbers. |

### 21-PAI-FLD-03 - cost is present and numeric for every product

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                       | Expected result                                 |
| --- | --------------------------------------------------------------------------- | ----------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                       |
| 2   | Check `cost` of every product.                                              | `cost` exists and is a number on every product. |

### 22-PAI-FLD-04 - created_at and updated_at are ISO-8601 timestamps with offset

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                       | Expected result                                               |
| --- | --------------------------------------------------------------------------- | ------------------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                                     |
| 2   | Check `created_at` and `updated_at` of every product.                       | Values look like `2024-01-31T10:15:00-05:00` or end with `Z`. |

### 23-PAI-FLD-05 - Product ids are stable between two consecutive pulls

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                       | Expected result                                           |
| --- | --------------------------------------------------------------------------- | --------------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                                 |
| 2   | Note the product ids and send the same request again.                       | HTTP 200 and a JSON body.                                 |
| 3   | Compare the ids of both pulls.                                              | Every id of the first pull is present in the second pull. |

### 24-PAI-TAX-01 - Percentage tax amounts are decimal fractions (0.06 = 6%)

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                       | Expected result                                                   |
| --- | --------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                                         |
| 2   | Check every tax of type `percentage`.                                       | `amount` is between 0 and 1 and `type` is `percentage` or `flat`. |

### 25-PAI-TAX-02 - Product without a tax group returns an empty taxes array

| Field        | Value                                                                                                                                                                      |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                                                                           |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                               |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The QA product with no tax group exists (PRE-2). |

| #   | Steps                                                                       | Expected result                             |
| --- | --------------------------------------------------------------------------- | ------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                   |
| 2   | Find the QA product with no tax group (PRE-2).                              | `taxes` is `[]` (not null and not missing). |

### 26-PAI-TAX-03 - Flat-amount tax uses the documented unit

| Field        | Value                                                                                                                                                                                  |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                                                                                       |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                           |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The QA product with a flat tax exists (PRE-2). Pending Q-16. |

| #   | Steps                                                                       | Expected result                                                                                    |
| --- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                                                                          |
| 2   | Find the QA product with a flat tax (PRE-2).                                | `type` is `flat` and `amount` uses the unit confirmed in Q-16 (dollars or cents, to be confirmed). |

### 27-PAI-PRC-01 - Each price has id, price_level_id, price_level and a numeric price

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                       | Expected result                                                                                                          |
| --- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                                                                                                |
| 2   | Check `prices` of every product.                                            | Each price has `id`, `price_level_id`, `price_level` and a numeric `price`; `price_level_id` is unique inside a product. |

### 28-PAI-PRC-02 - All price levels of a product are returned

| Field        | Value                                                                                                                                                                                          |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                                                                                               |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                   |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The QA shared product with at least two price levels exists (PRE-2). |

| #   | Steps                                                                       | Expected result                                              |
| --- | --------------------------------------------------------------------------- | ------------------------------------------------------------ |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                                    |
| 2   | Find the QA shared product (PRE-2) and list its `price_level_id` values.    | The list equals the configured price levels of that product. |

### 29-PAI-INV-01 - Inactive products are returned with active=false

| Field        | Value                                                                                                                                                             |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                                                                  |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                      |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The QA inactive product exists (PRE-2). |

| #   | Steps                                                                       | Expected result                                 |
| --- | --------------------------------------------------------------------------- | ----------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                       |
| 2   | Find the QA inactive product (PRE-2).                                       | The product is present and `active` is `false`. |

### 30-PAI-INV-02 - Zero or negative quantities are returned as-is

| Field        | Value                                                                                                                                                                             |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                                                                                  |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                      |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The QA product with quantity 0 or below exists (PRE-2). |

| #   | Steps                                                                       | Expected result                                                                                            |
| --- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                                                                                  |
| 2   | Find the QA product with quantity 0 or below (PRE-2).                       | The product is present and `quantity_on_hand` is numeric and 0 or below (not hidden and not changed to 0). |

## Group 04 - Authentication, access and errors

Source: `City Hive Integration - Inventory API Requirements.docx`, sections Authentication, Security and Errors; open answers Q-12 and Q-15 in the queries file. Group precondition: **Prerequisite Test Data** PRE-1 (all key variants). Cases that depend on Q-12 or Q-15 assert the status code now and the exact wording once the answer is known.

### 31-PAI-AUT-01 - Missing API key returns 401

| Field        | Value                                                          |
| ------------ | -------------------------------------------------------------- |
| Role         | API client without a key                                       |
| Environment  | `https://qa.pomodocloud.com`                                   |
| Precondition | The City Hive partner is configured for QA retailer A (PRE-1). |

| #   | Steps                                                                 | Expected result |
| --- | --------------------------------------------------------------------- | --------------- |
| 1   | Send `GET /api/v1/partners/inventory` without the `X-Api-Key` header. | HTTP 401.       |

### 32-PAI-AUT-02 - Invalid API key returns 401

| Field        | Value                                                          |
| ------------ | -------------------------------------------------------------- |
| Role         | API client with a random key                                   |
| Environment  | `https://qa.pomodocloud.com`                                   |
| Precondition | The City Hive partner is configured for QA retailer A (PRE-1). |

| #   | Steps                                                                 | Expected result |
| --- | --------------------------------------------------------------------- | --------------- |
| 1   | Send the GET request with header `X-Api-Key: invalid-key-0000000000`. | HTTP 401.       |

### 33-PAI-AUT-03 - Revoked API key returns 401

| Field        | Value                                                                       |
| ------------ | --------------------------------------------------------------------------- |
| Role         | API client using the revoked key (`API_KEY_REVOKED` from `.env`)            |
| Environment  | `https://qa.pomodocloud.com`                                                |
| Precondition | The key `API_KEY_REVOKED` was generated and then revoked in the UI (PRE-1). |

| #   | Steps                                                                | Expected result |
| --- | -------------------------------------------------------------------- | --------------- |
| 1   | Send the GET request with the revoked key `API_KEY_REVOKED` (PRE-1). | HTTP 401.       |

### 34-PAI-AUT-04 - API key in the query string is not accepted

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                                     | Expected result |
| --- | ----------------------------------------------------------------------------------------- | --------------- |
| 1   | Send `GET /api/v1/partners/inventory?api_key=<API_KEY_A>` without the `X-Api-Key` header. | HTTP 401.       |

### 35-PAI-ACC-01 - Key whose location toggle is Disabled returns 403

| Field        | Value                                                                                         |
| ------------ | --------------------------------------------------------------------------------------------- |
| Role         | API client using `API_KEY_PARTNER_DISABLED` from `.env`                                       |
| Environment  | `https://qa.pomodocloud.com`                                                                  |
| Precondition | The City Hive toggle of the QA location is Disabled and the key exists (PRE-1). Pending Q-15. |

| #   | Steps                                                         | Expected result                                                               |
| --- | ------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 1   | Send the GET request with `API_KEY_PARTNER_DISABLED` (PRE-1). | HTTP 403 with an error body (exact code and message to be confirmed in Q-15). |

### 36-PAI-ACC-02 - Key without the Inventory endpoint enabled returns 403

| Field        | Value                                                                                         |
| ------------ | --------------------------------------------------------------------------------------------- |
| Role         | API client using `API_KEY_ENDPOINT_DISABLED` from `.env`                                      |
| Environment  | `https://qa.pomodocloud.com`                                                                  |
| Precondition | The Inventory checkbox is unchecked for the partner and the key exists (PRE-1). Pending Q-15. |

| #   | Steps                                                          | Expected result                                            |
| --- | -------------------------------------------------------------- | ---------------------------------------------------------- |
| 1   | Send the GET request with `API_KEY_ENDPOINT_DISABLED` (PRE-1). | HTTP 403 (exact code and message to be confirmed in Q-15). |

### 37-PAI-ACC-03 - Partner globally disabled by Pomodo returns 403

| Field        | Value                                                                             |
| ------------ | --------------------------------------------------------------------------------- |
| Role         | API client using `API_KEY_PARTNER_GLOBALLY_DISABLED` from `.env`                  |
| Environment  | `https://qa.pomodocloud.com`                                                      |
| Precondition | City Hive is disabled at platform level and the key exists (PRE-1). Pending Q-15. |

| #   | Steps                                                                  | Expected result                                            |
| --- | ---------------------------------------------------------------------- | ---------------------------------------------------------- |
| 1   | Send the GET request with `API_KEY_PARTNER_GLOBALLY_DISABLED` (PRE-1). | HTTP 403 (exact code and message to be confirmed in Q-15). |

### 38-PAI-ACC-04 - 403 message is generic and does not reveal the reason or partner name

| Field        | Value                                                   |
| ------------ | ------------------------------------------------------- |
| Role         | API client using `API_KEY_PARTNER_DISABLED` from `.env` |
| Environment  | `https://qa.pomodocloud.com`                            |
| Precondition | Same as 35-PAI-ACC-01. Pending Q-15.                    |

| #   | Steps                                                       | Expected result                                                                  |
| --- | ----------------------------------------------------------- | -------------------------------------------------------------------------------- |
| 1   | Send the request of 35-PAI-ACC-01 and read `error.message`. | The message follows the wording agreed in Q-15 and does not contain "City Hive". |

### 39-PAI-SEC-01 - Response exposes no customer, payment or employee data

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                       | Expected result                                                                               |
| --- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                                                                     |
| 2   | Scan the property names of products, taxes and prices.                      | No property name relates to customers, payment, cards, employees, e-mail, phone or passwords. |

### 40-PAI-SEC-02 - A retailer key never returns another retailer's data

| Field        | Value                                                                                                                                                                                                                           |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                                                                                                                                |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                    |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The product that exists only for QA retailer B exists (PRE-2). Assumption A-01: one key per retailer. |

| #   | Steps                                                                           | Expected result                                    |
| --- | ------------------------------------------------------------------------------- | -------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`.     | HTTP 200 and a JSON body.                          |
| 2   | Search the response for the product that exists only for QA retailer B (PRE-2). | That product is not in the response of retailer A. |

### 41-PAI-ERR-01 - Error responses use the {error:{code,message}} shape

| Field        | Value                                                          |
| ------------ | -------------------------------------------------------------- |
| Role         | API client without a key                                       |
| Environment  | `https://qa.pomodocloud.com`                                   |
| Precondition | The City Hive partner is configured for QA retailer A (PRE-1). |

| #   | Steps                               | Expected result                                                                                                    |
| --- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| 1   | Send the GET request without a key. | HTTP 401.                                                                                                          |
| 2   | Read the JSON body.                 | The body has `error.code` and `error.message`, both non-empty strings (exact code values to be confirmed in Q-12). |

### 42-PAI-ERR-02 - Plain HTTP requests are rejected

| Field        | Value                                                                                                                                   |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                                        |
| Environment  | `https://qa.pomodocloud.com`                                                                                                            |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). Pending Q-12. |

| #   | Steps                                                           | Expected result                                                                                       |
| --- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 1   | Send the GET request to the `http://` address with `API_KEY_A`. | The data is not served over HTTP; the exact behaviour (redirect or error) is to be confirmed in Q-12. |

### 43-PAI-ERR-03 - Non-GET method returns 405

| Field        | Value                                                                                                                                   |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                                        |
| Environment  | `https://qa.pomodocloud.com`                                                                                                            |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). Pending Q-12. |

| #   | Steps                                                    | Expected result |
| --- | -------------------------------------------------------- | --------------- |
| 1   | Send `POST /api/v1/partners/inventory` with `API_KEY_A`. | HTTP 405.       |

### 44-PAI-ERR-04 - Unknown path returns 404

| Field        | Value                                                                                                                                   |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                                        |
| Environment  | `https://qa.pomodocloud.com`                                                                                                            |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). Pending Q-12. |

| #   | Steps                                                 | Expected result |
| --- | ----------------------------------------------------- | --------------- |
| 1   | Send `GET /api/v1/partners/unknown` with `API_KEY_A`. | HTTP 404.       |

### 45-PAI-ERR-05 - Invalid query parameter returns 400

| Field        | Value                                                                                                                                   |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                                        |
| Environment  | `https://qa.pomodocloud.com`                                                                                                            |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). Pending Q-12. |

| #   | Steps                                                            | Expected result                                                              |
| --- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory?page=abc` with `API_KEY_A`. | HTTP 400 with the error shape (paging parameters are still undecided; Q-12). |

## Group 05 - End to end: key lifecycle and data freshness

Source: `City Hive Integration - Inventory API Requirements.docx`, sections Key management and Inventory data; open answer Q-09 (caching) and the test-data decision TD-01. Group precondition: Groups 01 to 04 pass. Each case starts from a clean City Hive panel and removes the partner again at the end. Assumption A-01: one retailer-level key covers all locations.

### 46-PAI-LIF-01 - A key generated in the UI authenticates against the inventory API

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`), then API client using the generated key                                                   |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                              | Expected result                                                                 |
| --- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User and open **Tech User Config**, then click the **API** tab. | The **API** tab opens with the partner dropdown and the **Add Partner** button. |
| 2   | Select **City Hive** in the partner dropdown and click **Add Partner**.            | A **City Hive** partner panel appears.                                          |
| 3   | Switch the toggle on and click **Generate Key**, then **Show**.                    | The panel shows Enabled and the full key is readable.                           |
| 4   | Send `GET /api/v1/partners/inventory` with the shown key.                          | HTTP 200 with a body that has `count` and `products`.                           |
| 5   | Click **Remove Partner** and confirm (restores the starting state).                | The City Hive panel is removed.                                                 |

### 47-PAI-LIF-02 - Regenerating a key invalidates the old key immediately

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`), then API client using the generated key                                                   |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                                     | Expected result                                                                 |
| --- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User and open **Tech User Config**, then click the **API** tab.        | The **API** tab opens with the partner dropdown and the **Add Partner** button. |
| 2   | Select **City Hive** in the partner dropdown and click **Add Partner**.                   | A **City Hive** partner panel appears.                                          |
| 3   | Switch the toggle on and click **Generate Key**, then **Show**.                           | The panel shows Enabled and the full key is readable.                           |
| 4   | Note the key, click **Regenerate** and confirm, then click **Show** and note the new key. | The new key differs from the old key.                                           |
| 5   | Send `GET /api/v1/partners/inventory` with the old key.                                   | HTTP 401.                                                                       |
| 6   | Send `GET /api/v1/partners/inventory` with the new key.                                   | HTTP 200.                                                                       |
| 7   | Click **Remove Partner** and confirm (restores the starting state).                       | The City Hive panel is removed.                                                 |

### 48-PAI-LIF-03 - Revoking a key makes it fail with 401

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`), then API client using the generated key                                                   |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                              | Expected result                                                                 |
| --- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User and open **Tech User Config**, then click the **API** tab. | The **API** tab opens with the partner dropdown and the **Add Partner** button. |
| 2   | Select **City Hive** in the partner dropdown and click **Add Partner**.            | A **City Hive** partner panel appears.                                          |
| 3   | Switch the toggle on and click **Generate Key**, then **Show**.                    | The panel shows Enabled and the full key is readable.                           |
| 4   | Note the key, click **Revoke** and confirm.                                        | The key is removed from the panel.                                              |
| 5   | Send `GET /api/v1/partners/inventory` with the revoked key.                        | HTTP 401.                                                                       |
| 6   | Click **Remove Partner** and confirm (restores the starting state).                | The City Hive panel is removed.                                                 |

### 49-PAI-LIF-04 - Disabling the partner returns 403 and re-enabling restores access

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`), then API client using the generated key                                                   |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                              | Expected result                                                                 |
| --- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User and open **Tech User Config**, then click the **API** tab. | The **API** tab opens with the partner dropdown and the **Add Partner** button. |
| 2   | Select **City Hive** in the partner dropdown and click **Add Partner**.            | A **City Hive** partner panel appears.                                          |
| 3   | Switch the toggle on and click **Generate Key**, then **Show**.                    | The panel shows Enabled and the full key is readable.                           |
| 4   | Send `GET /api/v1/partners/inventory` with the key.                                | HTTP 200.                                                                       |
| 5   | Switch the toggle off.                                                             | The panel shows Disabled.                                                       |
| 6   | Send `GET /api/v1/partners/inventory` with the key.                                | HTTP 403.                                                                       |
| 7   | Switch the toggle on.                                                              | The panel shows Enabled.                                                        |
| 8   | Send `GET /api/v1/partners/inventory` with the key.                                | HTTP 200.                                                                       |
| 9   | Click **Remove Partner** and confirm (restores the starting state).                | The City Hive panel is removed.                                                 |

### 50-PAI-LIF-05 - Removing the partner invalidates its key

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`), then API client using the generated key                                                   |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                              | Expected result                                                                 |
| --- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User and open **Tech User Config**, then click the **API** tab. | The **API** tab opens with the partner dropdown and the **Add Partner** button. |
| 2   | Select **City Hive** in the partner dropdown and click **Add Partner**.            | A **City Hive** partner panel appears.                                          |
| 3   | Switch the toggle on and click **Generate Key**, then **Show**.                    | The panel shows Enabled and the full key is readable.                           |
| 4   | Click **Remove Partner** and confirm.                                              | The City Hive panel is removed.                                                 |
| 5   | Send `GET /api/v1/partners/inventory` with the removed partner's key.              | HTTP 401.                                                                       |

### 51-PAI-LIF-06 - Key shown in API Info (merchant) equals the key in Tech User Config

| Field        | Value                                                                                                                                                       |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`), then API client using the generated key                                                                                   |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. A Merchant User exists (PRE-0). |

| #   | Steps                                                                                                               | Expected result                                                                 |
| --- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User and open **Tech User Config**, then click the **API** tab.                                  | The **API** tab opens with the partner dropdown and the **Add Partner** button. |
| 2   | Select **City Hive** in the partner dropdown and click **Add Partner**.                                             | A **City Hive** partner panel appears.                                          |
| 3   | Switch the toggle on and click **Generate Key**, then **Show**.                                                     | The panel shows Enabled and the full key is readable.                           |
| 4   | In a second session log in as the Merchant User, open **Company Details → Web Info → API Info** and click **Show**. | The merchant sees a key.                                                        |
| 5   | Compare both keys.                                                                                                  | The keys are identical.                                                         |
| 6   | Send `GET /api/v1/partners/inventory` with the merchant key.                                                        | HTTP 200.                                                                       |
| 7   | Click **Remove Partner** and confirm (restores the starting state).                                                 | The City Hive panel is removed.                                                 |

### 52-PAI-LIF-07 - Last used is updated after a successful API call

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`), then API client using the generated key                                                   |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                              | Expected result                                                                 |
| --- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User and open **Tech User Config**, then click the **API** tab. | The **API** tab opens with the partner dropdown and the **Add Partner** button. |
| 2   | Select **City Hive** in the partner dropdown and click **Add Partner**.            | A **City Hive** partner panel appears.                                          |
| 3   | Switch the toggle on and click **Generate Key**, then **Show**.                    | The panel shows Enabled and the full key is readable.                           |
| 4   | Read **Last used** in the panel.                                                   | It is empty or shows "never".                                                   |
| 5   | Send `GET /api/v1/partners/inventory` with the key.                                | HTTP 200.                                                                       |
| 6   | Reload the page, open the **API** tab and read **Last used**.                      | It now shows a recent date and time.                                            |
| 7   | Click **Remove Partner** and confirm (restores the starting state).                | The City Hive panel is removed.                                                 |

### 53-PAI-FRS-01 - Quantity change is returned on the next pull

| Field        | Value                                                                                                                                                                                   |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`), then API client using the generated key                                                                                                               |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                            |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The QA shared product exists (PRE-2). Pending Q-09 and TD-01. |

| #   | Steps                                                                                       | Expected result                  |
| --- | ------------------------------------------------------------------------------------------- | -------------------------------- |
| 1   | Send the GET request with `API_KEY_A` and note `quantity_on_hand` of the QA shared product. | HTTP 200 and the value is noted. |
| 2   | In the application change the quantity on hand of that product.                             | The new quantity is saved.       |
| 3   | Send the GET request again (after the cache time confirmed in Q-09).                        | The new quantity is returned.    |

### 54-PAI-FRS-02 - Price level price change is returned on the next pull

| Field        | Value                                                                                                                                                                                   |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`), then API client using the generated key                                                                                                               |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                            |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The QA shared product exists (PRE-2). Pending Q-09 and TD-01. |

| #   | Steps                                                                                                 | Expected result                                      |
| --- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| 1   | Send the GET request with `API_KEY_A` and note the price of one price level of the QA shared product. | HTTP 200 and the price is noted.                     |
| 2   | In the application change that price level price.                                                     | The new price is saved.                              |
| 3   | Send the GET request again (after the cache time confirmed in Q-09).                                  | The new price is returned for that `price_level_id`. |

### 55-PAI-FRS-03 - Sale start/end price is reflected on the next pull

| Field        | Value                                                                                                                                                                                                                                        |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_USER`), then API client using the generated key                                                                                                                                                                    |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                                 |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The QA shared product exists (PRE-2). Pending Q-09 and TD-01 (how sales appear in the response is not documented). |

| #   | Steps                                                                      | Expected result                |
| --- | -------------------------------------------------------------------------- | ------------------------------ |
| 1   | Schedule a sale price on the QA shared product that ends in a few minutes. | The sale is saved.             |
| 2   | Send the GET request during the sale.                                      | The sale price is returned.    |
| 3   | Wait until the sale ends and send the request again.                       | The regular price is returned. |

### 56-PAI-FRS-04 - quantity_available equals on-hand minus committed quantity

| Field        | Value                                                                                                                                                                          |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Role         | Tech User (QA alias `TECH_USER`), then API client using the generated key                                                                                                      |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                   |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The QA shared product exists (PRE-2). Pending TD-01. |

| #   | Steps                                                                                                     | Expected result                                         |
| --- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| 1   | In the application set the quantity on hand to 20 and create a commitment of 5 for the QA shared product. | Both values are saved.                                  |
| 2   | Send the GET request with `API_KEY_A`.                                                                    | HTTP 200.                                               |
| 3   | Read `quantity_on_hand` and `quantity_available` of the product.                                          | `quantity_available` equals `quantity_on_hand` minus 5. |

## Group 06 - Performance and rate limit (k6)

Source: `City Hive Integration - Inventory API Requirements.docx`, sections Performance and Rate limiting; open answers Q-13 and Q-14 in the queries file. Group precondition: **Prerequisite Test Data** PRE-1 and PRE-2. Steps are run with k6 (see `k6/`). CPU and bandwidth of the Azure resources are read in Azure Monitor.

### 57-PAI-PRF-01 - Single store with about 5,000 products responds in under 5 seconds

| Field        | Value                                                                                                                  |
| ------------ | ---------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using `API_KEY_5000` from `.env`                                                                            |
| Environment  | `https://qa.pomodocloud.com`                                                                                           |
| Precondition | The QA store with about 5,000 products exists (PRE-2). Pending Q-09 (cached repeats can hide the real time) and TD-01. |

| #   | Steps                                                               | Expected result                                       |
| --- | ------------------------------------------------------------------- | ----------------------------------------------------- |
| 1   | Run `k6/inventory-5000.js` with `API_KEY_5000` (one user, 5 pulls). | Every response is HTTP 200 with about 5,000 products. |
| 2   | Read the maximum response time.                                     | The maximum is under 5 seconds.                       |

### 58-PAI-PRF-02 - Compressed 5,000-product payload stays under 1 MB

| Field        | Value                                                                 |
| ------------ | --------------------------------------------------------------------- |
| Role         | API client using `API_KEY_5000` from `.env`                           |
| Environment  | `https://qa.pomodocloud.com`                                          |
| Precondition | The QA store with about 5,000 products exists (PRE-2). Pending TD-01. |

| #   | Steps                                                      | Expected result                                                                                                                                                  |
| --- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Pull the 5,000-product store with `Accept-Encoding: gzip`. | HTTP 200.                                                                                                                                                        |
| 2   | Read `Content-Encoding` and `Content-Length`.              | `Content-Encoding` is `gzip` and `Content-Length` is under 1 MB (the case fails on purpose when no `Content-Length` is sent; check the wire size manually then). |

### 59-PAI-PRF-03 - Rate limit: more than 60 requests per minute returns 429

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                     | Expected result                                                                                                                              |
| --- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Run `k6/rate-limit.js`: 70 requests with one key within about 30 seconds. | The run completes.                                                                                                                           |
| 2   | Count the responses.                                                      | No more than 60 are HTTP 200 and at least one is HTTP 429 (re-run if the burst crossed a window boundary; the window type is not specified). |

### 60-PAI-PRF-04 - 50 stores pulling at the same time stay within the response-time targets

| Field        | Value                                                                           |
| ------------ | ------------------------------------------------------------------------------- |
| Role         | API clients using the keys in `API_KEYS`                                        |
| Environment  | `https://qa.pomodocloud.com`                                                    |
| Precondition | 50 QA stores with keys exist (`API_KEYS`, PRE-2). Pending Q-13, Q-14 and TD-01. |

| #   | Steps                                                               | Expected result                                               |
| --- | ------------------------------------------------------------------- | ------------------------------------------------------------- |
| 1   | Run `k6/load-stores.js` with 50 stores (one key each, `STORES=50`). | All 50 pulls are sent.                                        |
| 2   | Read the p95 response time and the error rate.                      | p95 is under 5 seconds and the error rate is under 1 percent. |
| 3   | Read CPU and bandwidth of the Azure resources in Azure Monitor.     | Values stay under the thresholds confirmed in Q-14.           |

### 61-PAI-PRF-05 - Scaling run at 10, 50 and 100 stores

| Field        | Value                                                                      |
| ------------ | -------------------------------------------------------------------------- |
| Role         | API clients using the keys in `API_KEYS`                                   |
| Environment  | `https://qa.pomodocloud.com`                                               |
| Precondition | 100 QA stores with keys exist (`API_KEYS`, PRE-2). Pending Q-14 and TD-01. |

| #   | Steps                                                                                        | Expected result                                                                                                 |
| --- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 1   | Run `k6/load-stores.js` three times with `STORES=10`, `50` and `100` and `TC=61-PAI-PRF-05`. | All three runs complete.                                                                                        |
| 2   | Compare p95 and error rate of the three runs.                                                | p95 stays under 5 seconds and the error rate under 1 percent in each run; the trend shows no sharp degradation. |

### 62-PAI-PRF-06 - Smoke: the endpoint answers quickly under minimal load

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                 | Expected result                                               |
| --- | ----------------------------------------------------- | ------------------------------------------------------------- |
| 1   | Run `k6/smoke.js` (1 user, 5 pulls) with `API_KEY_A`. | The run completes.                                            |
| 2   | Read the error rate and p95.                          | The error rate is under 1 percent and p95 is under 5 seconds. |

## Out of scope (not test cases)

These items were in the original requirements but were descoped by the answers in the queries file. They have no `###` heading, so they do not affect case serials and are not automated.

| Ref   | Item                                    | Reason                                                        |
| ----- | --------------------------------------- | ------------------------------------------------------------- |
| OOS-1 | Products to send: "Only checked" filter | Q-05 and Q-06: no filtering; all products are always returned |
| OOS-2 | Online Products tab "City Hive" column  | Q-06: not part of this phase                                  |
