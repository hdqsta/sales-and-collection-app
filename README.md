# Sales & Collection B2B

A web app for monitoring B2B customer payments at PLN Icon Plus SBU Regional Sumbagsel (Palembang): it groups every outstanding invoice into an **aging category**, lets **Sales** record follow-ups with a target cash-in date, lets **Collection** issue numbered collection letters, and gives the **Administrator** one place to load aging data, confirm payments and see the overall picture.

Built during an internship (Kerja Praktik) as a redesign of the sales-collection workflow around the company's existing CRM.

> **Status:** MVP complete and covered by feature tests; see [Limitations](#limitations) for what's not done.

![Admin dashboard: payments to check](docs/screenshots/admin-dashboard.jpg)

## The Problem

The existing CRM handled customers and transactions, but the collection side of the work was still largely manual:

- **No real-time aging view.** Staff could not see at a glance which customers were late and by how much, so follow-ups on overdue payments were often missed or late.
- **Manual data entry.** Billing data was typed in by hand, which invited human error.
- **Collection letters written by hand.** Staff had to check due dates periodically and draft warning letters themselves.
- **Slow follow-up hurts cash flow.** Late collection delays cash-in and strains relationships with B2B customers.

## The Solution

| Problem | How the app solves it |
|---|---|
| No aging view | Every invoice is classified automatically from its due date into **Lancar, Aging 0–4** (1–30, 31–60, 61–90, 91–120, >120 days overdue); monitoring pages filter by aging and the admin sees the distribution as a chart |
| Manual data entry | Admin **uploads the aging data as Excel/CSV** from a template; customers and invoices are created or updated by ID, and each invalid row is reported with its line number and reason instead of failing the whole file |
| Hand-written letters | Collection creates a letter from the invoice (warning, outstanding confirmation, or debt statement); the app assigns a **sequential number per month** (e.g. `001/COLL/ICON+/XII/2026`) and renders a printable A4 letter |
| Slow follow-up | Sales records each follow-up (progress status, notes, **target cash-in date**); followed-up invoices appear in the Sales invoice list, ready to **print** |
| Unclear payment status | Admin **confirms or rejects** payments; confirming writes a cash-in record and marks the invoice paid, and a paid invoice cannot be confirmed twice or rejected |

## Workflow

```mermaid
flowchart LR
    A["Admin uploads aging data<br/>(.xlsx / .csv)"] --> B["Customers & invoices<br/>created or updated"]
    B --> C{"Aging from due date<br/>Lancar · Aging 0–4"}
    C --> S["Sales: follow-up<br/>status, notes,<br/>target cash-in"]
    C --> K["Collection: create letter<br/>numbered per month"]
    S --> I["Sales: print invoice"]
    K --> L["Collection: print letter"]
    I --> P["Customer pays"]
    L --> P
    P --> V{"Admin: confirm payment?"}
    V -- confirm --> D["Invoice paid +<br/>cash-in recorded"]
    V -- reject --> R["Invoice rejected"]
```

## Screenshots

| Admin: monitoring with aging distribution | Collection: monitoring by aging |
|---|---|
| ![Admin monitoring](docs/screenshots/admin-monitoring.jpg) | ![Collection monitoring](docs/screenshots/collection-monitoring.jpg) |
| **Collection: printable collection letter** | **Sales: follow-up with target cash-in** |
| ![Collection letter](docs/screenshots/collection-letter.jpg) | ![Sales follow-up](docs/screenshots/sales-follow-up.jpg) |
| **Sales: printable invoice** | |
| ![Sales invoice](docs/screenshots/sales-invoice.jpg) | |

All customers, contract numbers, bank accounts and signatures in the demo data and printed documents are fictional, and every printed page is watermarked **DOKUMEN DEMO**.

## Features

**Administrator**
- Dashboard opens on the payments to check: unpaid invoices whose target cash-in date has arrived, each linked to its cash-in row
- User management: create, edit, search, activate/deactivate (deactivated users can't log in or reset their password), with a guard against deleting your own account
- Monitoring: totals for users, customers, letters and this month's cash-in, aging distribution chart, follow-up status
- Cash-in: confirm or reject payments, filter by status
- Data Master: download the template, upload `.xlsx`/`.csv` (max 5 MB), see created/updated counts and per-row errors, browse uploaded data by upload date

**Collection staff**
- Monitoring of invoices filtered by period, aging category or customer
- Create collection letters (type, billing period, due date, notes) with automatic monthly numbering
- Collection letter list filtered by period and type; view and print/save each letter as PDF

**Sales staff**
- Monitoring with follow-up: update progress status (user verification, payment verification, cash-in mapping, warning letter, debt letter, isolation, deactivation, pullout), notes and target cash-in date (not required once the service is deactivated or pulled out)
- Invoice list of followed-up invoices, searchable by invoice or customer ID, with a printable A4 invoice (tax breakdown and amount in words)
- Telecollection log of all follow-ups, filtered by status and date

**All roles**
- A work queue on the dashboard, most urgent first: Sales sees invoices nobody has followed up, Collection sees overdue invoices without a letter, the Administrator sees payments to check
- Cash-in list (read-only for non-admins), customer information with filters
- Forgot password: reset link by email, same response whether or not the email is registered
- Indonesian validation messages; ID/EN switch for the interface

**Platform**
- Role-based routes via a custom `role:` middleware, checked again in controllers for admin-only actions
- Inertia.js: server-side routing in Laravel, pages rendered by React

## Data Model

Main tables and their key columns. IDs are business identifiers (strings) taken from the source data rather than auto-increment numbers. Every relationship below is a database foreign key, so records that are still referenced can't be deleted (a user with activity history is deactivated instead).

```mermaid
erDiagram
    USERS ||--o{ FOLLOW_UPS : "records (sales_staff_id)"
    USERS ||--o{ COLLECTION_LETTERS : "creates (created_by)"
    USERS ||--o{ CASH_INS : "confirms (input_by)"
    USERS ||--o{ MASTER_DATA : "uploads (upload_by)"
    CUSTOMERS ||--o{ MASTER_DATA : has
    CUSTOMERS ||--o{ INVOICES : billed
    MASTER_DATA ||--o{ INVOICES : "source of"
    INVOICES ||--o{ FOLLOW_UPS : "followed up by"
    INVOICES ||--o{ COLLECTION_LETTERS : "subject of"
    INVOICES ||--o{ CASH_INS : "paid by"

    USERS {
        string user_id PK
        string username UK
        string email UK
        string nama_lengkap
        enum role "administrator | collection_staff | sales_staff"
        enum status "aktif | nonaktif"
    }
    CUSTOMERS {
        string customer_id PK
        string nama_pelanggan
        string nomor_kontrak
        string pic_name
        string pic_phone
    }
    MASTER_DATA {
        string master_data_id PK
        string customer_id FK
        string periode
        date tanggal_upload
        string upload_by FK
        string no_kontrak "nullable"
        string file_source
    }
    INVOICES {
        string invoice_id PK
        string customer_id FK
        string master_data_id FK
        date tanggal_invoice
        date tanggal_jatuh_tempo "drives aging category"
        string periode_tagihan
        decimal total_tagihan
        enum status_pembayaran "unpaid | partial | paid | rejected"
    }
    FOLLOW_UPS {
        string follow_up_id PK
        string invoice_id FK
        string sales_staff_id FK
        string status_progress
        text catatan
        date target_cash_in "nullable"
    }
    COLLECTION_LETTERS {
        string letter_id PK
        string no_surat "001/COLL/ICON+/XII/2026"
        string invoice_id FK
        enum tipe_surat "peringatan | konfirmasi_outstanding | surat_hutang"
        date tanggal_jatuh_tempo
        int aging_category
        string created_by FK
    }
    CASH_INS {
        string cash_in_id PK
        string invoice_id FK
        decimal jumlah_pembayaran
        date tanggal_cash_in
        string input_by FK
        enum status "pending | confirmed | rejected"
    }
```

## Tech Stack

Laravel 12 · PHP 8.2+ · Inertia.js 2 · React 19 · Tailwind CSS · Chart.js · SweetAlert2 · OpenSpout (Excel/CSV) · MySQL · Vite · PHPUnit

## Getting Started

```bash
git clone https://github.com/hdqsta/sales-and-collection-app.git
cd sales-and-collection-app
composer install
npm install
cp .env.example .env
php artisan key:generate
# create a MySQL database and set DB_* in .env, then:
php artisan migrate --seed   # demo accounts and fictional sample data
npm run build
php artisan serve
```

Open http://localhost:8000 and log in with a demo account (password: `password123`):

| Role       | Username     | Email                    |
|------------|--------------|--------------------------|
| Admin      | `admin`      | admin@example.com        |
| Collection | `collection` | collection@example.com   |
| Sales      | `sales`      | sales@example.com        |

Password reset emails use `MAIL_MAILER=log` by default, so the email and its reset link are written to `storage/logs/laravel.log`. Set SMTP details in `.env` to send real email.

For development, `composer dev` runs the server, queue, log viewer and Vite together.

## Tests

```bash
composer test
```

Feature tests (run on in-memory SQLite) cover role-based page access, sales follow-up and target cash-in rules, collection letter creation and numbering, invoice and letter printing, Data Master upload (valid rows, invalid rows, updates), cash-in confirm/reject, user management, and the password reset flow including deactivated accounts.

## Project Structure

```
app/Http/Controllers/MonitoringController.php        Monitoring per role, follow-ups, letter creation
app/Http/Controllers/CollectionLetterController.php  Letter list and printable letter
app/Http/Controllers/InvoiceController.php           Sales invoice list and printable invoice
app/Http/Controllers/CashInController.php            Cash-in list, confirm/reject
app/Http/Controllers/DataMasterController.php        Aging data upload and history
app/Services/DataMasterImporter.php                  Excel/CSV parsing, row validation, upsert
app/Models/Invoice.php                               Aging category from due date
app/Models/CollectionLetter.php                      Letter types and monthly numbering
app/Http/Middleware/RoleMiddleware.php               Role-based route protection
resources/js/Pages/                                  React pages per role (Admin, Collection, Sales)
resources/views/print/                               Printable invoice and letters
tests/Feature/                                       Feature tests
```

## Limitations

- **Login with Google** is shown on the login page but not wired up yet.
- No integration with the company's CRM or WhatsApp; data comes in through the Data Master upload.
- PDFs come from the browser's print dialog rather than server-side generation.
- Server-side messages are always in Indonesian; the ID/EN switch only changes the interface text.
