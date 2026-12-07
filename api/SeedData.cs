public static class SeedData
{
    public static void Load(AppDbContext db)
    {
        if (db.Documents.Any()) return;
        db.Documents.AddRange(All().Select(d => (ArchiveDocument)d));
        db.SaveChanges();
    }

    private static D[] All() =>
    [
        new(1, "Invoice 4500012345 - Northwind Supplies", "SAP ECC 6.0", "Invoice", Classification.Internal, "2019-03-14", "2029-03-14",
            "Vendor invoice from Northwind Supplies for 120 pallets of packaging material, net amount EUR 18,400, VAT 19%. Posted to GL 400100. Payment terms 30 days net. Approved by procurement on 2019-03-12."),
        new(2, "Supplier agreement - Northwind Supplies 2019-2024", "SAP ECC 6.0", "Contract", Classification.Confidential, "2019-01-10", "2034-01-10",
            "Framework agreement with Northwind Supplies. Volume discount of 6% above 100 pallets per quarter. Termination requires 90 days written notice. Liability capped at EUR 500,000. Governing law: Germany."),
        new(3, "Quarterly ledger Q4 2018", "Oracle EBS 11i", "Report", Classification.Internal, "2019-01-31", "2029-01-31",
            "General ledger summary for Q4 2018. Revenue EUR 4.2M, cost of goods EUR 2.9M. Accruals of EUR 120,000 reversed in January. Reconciliation of intercompany accounts completed without differences."),
        new(4, "GDPR erasure request - customer 88231", "Lotus Notes", "Request", Classification.Confidential, "2021-06-02", "2024-06-02",
            "Customer 88231 asked for erasure of personal data under Art. 17 GDPR. Legal review confirmed no retention duty for marketing data. Invoices must stay until 2029 under tax law, so they were restricted instead of deleted."),
        new(5, "Retention policy - financial records", "Legacy ERP (AS/400)", "Policy", Classification.Public, "2018-09-01", "2038-09-01",
            "Financial records: invoices, ledgers and tax filings are kept 10 years from the end of the fiscal year. Contracts are kept 10 years after termination. Employee records follow HR policy. Deletion needs approval from Compliance."),
        new(6, "Tax filing FY2018 - VAT annual return", "SAP ECC 6.0", "Tax filing", Classification.Confidential, "2019-07-15", "2029-07-15",
            "Annual VAT return for FY2018 submitted on 2019-07-15. Total output VAT EUR 612,400, input VAT EUR 488,900, payable EUR 123,500. Prepared by Finance, reviewed by external auditor."),
        new(7, "Migration plan - AS/400 to cloud archive", "Legacy ERP (AS/400)", "Plan", Classification.Internal, "2020-02-20", "2030-02-20",
            "Plan to move AS/400 financial data to a read-only archive. Phase 1: extract 14 years of ledgers. Phase 2: validate checksums and row counts. Phase 3: decommission the AS/400 after sign-off from Compliance."),
        new(8, "Access review 2020 - finance users", "Oracle EBS 11i", "Audit", Classification.Confidential, "2020-11-05", "2030-11-05",
            "Quarterly access review found 7 users with both payment-release and vendor-master rights, a segregation-of-duties conflict. Rights were removed on 2020-11-03. Two former employees still had active accounts and were disabled."),
        new(9, "Invoice 4500019876 - Contoso Logistics", "SAP ECC 6.0", "Invoice", Classification.Internal, "2020-05-08", "2030-05-08",
            "Freight invoice from Contoso Logistics for April 2020 shipments to Poland and Czechia. Net EUR 7,950, VAT 19%. Two line items disputed and credited on 2020-05-21."),
        new(10, "Email - supplier price increase notice", "Lotus Notes", "Email", Classification.Internal, "2019-10-02", "2029-10-02",
            "Northwind Supplies announced a 4% price increase from 2020-01-01 because of raw material costs. Procurement asked to apply the contract discount first. Reply sent on 2019-10-09."),
        new(11, "Employee handbook - remote work", "Lotus Notes", "Policy", Classification.Public, "2020-04-01", "2030-04-01",
            "Employees may work remotely up to 3 days a week with manager approval. Company laptops must use full-disk encryption. Customer data may not be stored on private devices."),
        new(12, "Internal audit report - procure-to-pay 2019", "Oracle EBS 11i", "Audit", Classification.Confidential, "2020-03-10", "2030-03-10",
            "Audit of procure-to-pay found 3 purchase orders approved after the invoice date, and duplicate payments of EUR 4,300 to one vendor. Management agreed to enable three-way matching by Q3 2020."),
        new(13, "Quarterly ledger Q2 2019", "Oracle EBS 11i", "Report", Classification.Internal, "2019-07-31", "2029-07-31",
            "General ledger summary for Q2 2019. Revenue EUR 4.6M, cost of goods EUR 3.1M. A one-off provision of EUR 90,000 was booked for a warranty claim."),
        new(14, "Data processing agreement - cloud hosting", "SAP ECC 6.0", "Contract", Classification.Confidential, "2021-02-12", "2031-02-12",
            "DPA with the hosting provider. Data stays in the EU. Sub-processors need 30 days prior notice. Breach notification within 24 hours. Audit rights once per year."),
        new(15, "Archive access log export - Jan 2021", "Legacy ERP (AS/400)", "Log", Classification.Internal, "2021-02-01", "2026-02-01",
            "Export of 48,210 read events on the archive in January 2021. Peak load on 2021-01-28 during year-end close. No failed login bursts. Two users exported more than 5,000 rows."),
        new(16, "Invoice 4500023310 - Fabrikam Consulting", "SAP ECC 6.0", "Invoice", Classification.Internal, "2021-09-30", "2031-09-30",
            "Consulting invoice from Fabrikam for the data migration project, 85 days at EUR 920 per day, total EUR 78,200 net. Milestone 2 accepted by the project lead on 2021-09-24."),
    ];

    private sealed record D(int Id, string Title, string Source, string Category, Classification Class,
        string Archived, string Retain, string Body)
    {
        public static implicit operator ArchiveDocument(D d) => new()
        {
            Id = d.Id, Title = d.Title, SourceSystem = d.Source, Category = d.Category, Classification = d.Class,
            ArchivedOn = DateOnly.Parse(d.Archived), RetainUntil = DateOnly.Parse(d.Retain), Body = d.Body,
        };
    }
}
