CREATE OR ALTER PROCEDURE [dbo].[sp_GetContactsPageBased]
    @PageSize INT = 20,
    @PageNumber INT = 1,
    @SearchTerm NVARCHAR(255) = NULL,
    @CampaignID INT = NULL,
    @ProductID INT = NULL,
    @Status NVARCHAR(50) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @Offset INT = (@PageNumber - 1) * @PageSize;
    
    -- Use your optimized index for pagination
    SELECT 
        c.ContactID,
        c.FirstName,
        c.LastName,
        CONCAT(c.FirstName, ' ', c.LastName) AS Name,
        c.EmailAddress,
        c.CompanyName,
        c.JobTitle,
        ca.CampaignName,
        p.ProductName,
        c.Status,
        c.CreatedDate,
        c.LinkedInURL,
        c.PhoneNumber
    FROM Contacts c WITH (INDEX(IX_Contacts_Pagination_Optimized))
    LEFT JOIN Campaigns ca ON c.CampaignID = ca.CampaignID
    LEFT JOIN Products p ON c.ProductID = p.ProductID
    WHERE 
        (@SearchTerm IS NULL 
            OR c.FirstName LIKE @SearchTerm + '%'
            OR c.LastName LIKE @SearchTerm + '%'
            OR c.CompanyName LIKE @SearchTerm + '%'
            OR c.EmailAddress LIKE @SearchTerm + '%')
        AND (@CampaignID IS NULL OR c.CampaignID = @CampaignID)
        AND (@ProductID IS NULL OR c.ProductID = @ProductID)
        AND (@Status IS NULL OR c.Status = @Status)
    ORDER BY 
        c.ContactID DESC  -- Matches your index key
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END;

CREATE OR ALTER PROCEDURE [dbo].[sp_GetContactsCount]
    @SearchTerm NVARCHAR(255) = NULL,
    @CampaignID INT = NULL,
    @ProductID INT = NULL,
    @Status NVARCHAR(50) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Use filtered index for better performance
    SELECT COUNT(*) AS TotalCount
    FROM Contacts c
    WHERE 
        (@SearchTerm IS NULL 
            OR c.FirstName LIKE @SearchTerm + '%'
            OR c.LastName LIKE @SearchTerm + '%'
            OR c.CompanyName LIKE @SearchTerm + '%'
            OR c.EmailAddress LIKE @SearchTerm + '%')
        AND (@CampaignID IS NULL OR c.CampaignID = @CampaignID)
        AND (@ProductID IS NULL OR c.ProductID = @ProductID)
        AND (@Status IS NULL OR c.Status = @Status);
END;

TableName	IndexName	IndexType	IsUnique	IsPrimaryKey	ColumnPosition	ColumnName	IsDescending	IsIncludedColumn
Campaigns	IX_Campaigns_Name	NONCLUSTERED	0	0	1	CampaignName	0	0
Campaigns	IX_Campaigns_Name	NONCLUSTERED	0	0	2	CampaignID	0	1
Campaigns	IX_Campaigns_Name	NONCLUSTERED	0	0	3	CampaignDescription	0	1
Campaigns	PK__Campaign__3F5E8D79974B7DC4	CLUSTERED	1	1	1	CampaignID	0	0
Contacts	IDX_Contacts_CampaignID	NONCLUSTERED	0	0	1	CampaignID	0	0
Contacts	IDX_Contacts_CampaignID	NONCLUSTERED	0	0	2	ContactID	0	1
Contacts	IDX_Contacts_CampaignID	NONCLUSTERED	0	0	3	FirstName	0	1
Contacts	IDX_Contacts_CampaignID	NONCLUSTERED	0	0	4	LastName	0	1
Contacts	IDX_Contacts_CampaignID	NONCLUSTERED	0	0	5	EmailAddress	0	1
Contacts	IDX_Contacts_CampaignID	NONCLUSTERED	0	0	6	CompanyName	0	1
Contacts	IDX_Contacts_CampaignID	NONCLUSTERED	0	0	7	JobTitle	0	1
Contacts	IDX_Contacts_CampaignID	NONCLUSTERED	0	0	8	Status	0	1
Contacts	idx_Contacts_ContactID	NONCLUSTERED	0	0	1	ContactID	0	0
Contacts	IX_Contacts_Duplicate_Check	NONCLUSTERED	0	0	1	EmailAddress	0	0
Contacts	IX_Contacts_Duplicate_Check	NONCLUSTERED	0	0	2	CampaignID	0	0
Contacts	IX_Contacts_Duplicate_Check	NONCLUSTERED	0	0	3	ProductID	0	0
Contacts	IX_Contacts_Duplicate_Check	NONCLUSTERED	0	0	4	ContactID	0	1
Contacts	IX_Contacts_Duplicate_Check	NONCLUSTERED	0	0	5	Status	0	1
Contacts	IX_Contacts_Filter_Optimized	NONCLUSTERED	0	0	1	CampaignID	0	0
Contacts	IX_Contacts_Filter_Optimized	NONCLUSTERED	0	0	2	ProductID	0	0
Contacts	IX_Contacts_Filter_Optimized	NONCLUSTERED	0	0	3	Status	0	0
Contacts	IX_Contacts_Filter_Optimized	NONCLUSTERED	0	0	4	CreatedDate	0	0
Contacts	IX_Contacts_Filter_Optimized	NONCLUSTERED	0	0	5	ContactID	0	1
Contacts	IX_Contacts_Filter_Optimized	NONCLUSTERED	0	0	6	FirstName	0	1
Contacts	IX_Contacts_Filter_Optimized	NONCLUSTERED	0	0	7	LastName	0	1
Contacts	IX_Contacts_Filter_Optimized	NONCLUSTERED	0	0	8	EmailAddress	0	1
Contacts	IX_Contacts_Filter_Optimized	NONCLUSTERED	0	0	9	CompanyName	0	1
Contacts	IX_Contacts_Filter_Optimized	NONCLUSTERED	0	0	10	JobTitle	0	1
Contacts	IX_Contacts_LinkedIn	NONCLUSTERED	0	0	1	LinkedInURL	0	0
Contacts	IX_Contacts_LinkedIn	NONCLUSTERED	0	0	2	ContactID	0	1
Contacts	IX_Contacts_LinkedIn_Check	NONCLUSTERED	0	0	1	LinkedInURL	0	0
Contacts	IX_Contacts_LinkedIn_Check	NONCLUSTERED	0	0	2	ContactID	0	1
Contacts	IX_Contacts_LinkedIn_Check	NONCLUSTERED	0	0	3	EmailAddress	0	1
Contacts	IX_Contacts_LinkedIn_Check	NONCLUSTERED	0	0	4	Status	0	1
Contacts	IX_Contacts_LinkedIn_Status	NONCLUSTERED	0	0	1	LinkedInURL	0	0
Contacts	IX_Contacts_LinkedIn_Status	NONCLUSTERED	0	0	2	Status	0	0
Contacts	IX_Contacts_LinkedIn_Status	NONCLUSTERED	0	0	3	ContactID	0	1
Contacts	IX_Contacts_LinkedIn_Status	NONCLUSTERED	0	0	4	ProductID	0	1
Contacts	IX_Contacts_LinkedIn_Status	NONCLUSTERED	0	0	5	CampaignID	0	1
Contacts	IX_Contacts_Pagination_Optimized	NONCLUSTERED	0	0	1	ContactID	1	0
Contacts	IX_Contacts_Pagination_Optimized	NONCLUSTERED	0	0	2	CampaignID	0	0
Contacts	IX_Contacts_Pagination_Optimized	NONCLUSTERED	0	0	3	ProductID	0	0
Contacts	IX_Contacts_Pagination_Optimized	NONCLUSTERED	0	0	4	Status	0	0
Contacts	IX_Contacts_Pagination_Optimized	NONCLUSTERED	0	0	5	FirstName	0	1
Contacts	IX_Contacts_Pagination_Optimized	NONCLUSTERED	0	0	6	LastName	0	1
Contacts	IX_Contacts_Pagination_Optimized	NONCLUSTERED	0	0	7	EmailAddress	0	1
Contacts	IX_Contacts_Pagination_Optimized	NONCLUSTERED	0	0	8	CompanyName	0	1
Contacts	IX_Contacts_Pagination_Optimized	NONCLUSTERED	0	0	9	JobTitle	0	1
Contacts	IX_Contacts_Search_Optimized	NONCLUSTERED	0	0	1	FirstName	0	0
Contacts	IX_Contacts_Search_Optimized	NONCLUSTERED	0	0	2	LastName	0	0
Contacts	IX_Contacts_Search_Optimized	NONCLUSTERED	0	0	3	CompanyName	0	0
Contacts	IX_Contacts_Search_Optimized	NONCLUSTERED	0	0	4	EmailAddress	0	1
Contacts	IX_Contacts_Search_Optimized	NONCLUSTERED	0	0	5	JobTitle	0	1
Contacts	IX_Contacts_Search_Optimized	NONCLUSTERED	0	0	6	Status	0	1
Contacts	IX_Contacts_Search_Optimized	NONCLUSTERED	0	0	7	CreatedDate	0	1
Contacts	IX_Contacts_Status	NONCLUSTERED	0	0	1	Status	0	0
Contacts	IX_Contacts_Status	NONCLUSTERED	0	0	2	ContactID	0	1
Contacts	IX_Contacts_Status	NONCLUSTERED	0	0	3	EmailAddress	0	1
Contacts	IX_Contacts_Unique_Combo	NONCLUSTERED	0	0	1	EmailAddress	0	0
Contacts	IX_Contacts_Unique_Combo	NONCLUSTERED	0	0	2	CampaignID	0	0
Contacts	IX_Contacts_Unique_Combo	NONCLUSTERED	0	0	3	ProductID	0	0
Contacts	PK__Contacts__5C6625BB98FDDAA9	CLUSTERED	1	1	1	ContactID	0	0
Contacts	UQ_Contacts_Email_Campaign_Product	NONCLUSTERED	1	0	1	EmailAddress	0	0
Contacts	UQ_Contacts_Email_Campaign_Product	NONCLUSTERED	1	0	2	CampaignID	0	0
Contacts	UQ_Contacts_Email_Campaign_Product	NONCLUSTERED	1	0	3	ProductID	0	0
EmailLogs	idx_EmailLogs_Generated_Scheduled	NONCLUSTERED	0	0	1	EmailStatus	0	0
EmailLogs	idx_EmailLogs_Generated_Scheduled	NONCLUSTERED	0	0	2	NextScheduledDate	0	0
EmailLogs	idx_EmailLogs_Generated_Scheduled	NONCLUSTERED	0	0	3	StepNumber	0	0
EmailLogs	idx_EmailLogs_Generated_Scheduled	NONCLUSTERED	0	0	4	Subject	0	1
EmailLogs	idx_EmailLogs_Generated_Scheduled	NONCLUSTERED	0	0	5	Body	0	1
EmailLogs	idx_EmailLogs_Generated_Scheduled	NONCLUSTERED	0	0	6	MessageID	0	1
EmailLogs	idx_EmailLogs_Generated_Scheduled	NONCLUSTERED	0	0	7	SentDate	0	1
EmailLogs	idx_EmailLogs_Generated_Scheduled	NONCLUSTERED	0	0	8	SequenceID	0	1
EmailLogs	idx_EmailLogs_Seq_Step_Sent	NONCLUSTERED	0	0	1	SequenceID	0	0
EmailLogs	idx_EmailLogs_Seq_Step_Sent	NONCLUSTERED	0	0	2	StepNumber	0	0
EmailLogs	idx_EmailLogs_Seq_Step_Sent	NONCLUSTERED	0	0	3	MessageID	0	1
EmailLogs	idx_EmailLogs_Seq_Step_Sent	NONCLUSTERED	0	0	4	EmailStatus	0	1
EmailLogs	idx_EmailLogs_Seq_Step_Sent	NONCLUSTERED	0	0	5	SentDate	0	1
EmailLogs	IX_EmailLogs_ScheduledQuery	NONCLUSTERED	0	0	1	NextScheduledDate	0	0
EmailLogs	IX_EmailLogs_ScheduledQuery	NONCLUSTERED	0	0	2	EmailStatus	0	0
EmailLogs	IX_EmailLogs_ScheduledQuery	NONCLUSTERED	0	0	3	StepNumber	0	0
EmailLogs	IX_EmailLogs_ScheduledQuery	NONCLUSTERED	0	0	4	SequenceID	0	1
EmailLogs	IX_EmailLogs_ScheduledQuery	NONCLUSTERED	0	0	5	Subject	0	1
EmailLogs	IX_EmailLogs_ScheduledQuery	NONCLUSTERED	0	0	6	Body	0	1
EmailLogs	IX_EmailLogs_StepCompletion	NONCLUSTERED	0	0	1	SequenceID	0	0
EmailLogs	IX_EmailLogs_StepCompletion	NONCLUSTERED	0	0	2	StepNumber	0	0
EmailLogs	IX_EmailLogs_StepCompletion	NONCLUSTERED	0	0	3	EmailStatus	0	0
EmailLogs	IX_EmailLogs_StepCompletion	NONCLUSTERED	0	0	4	SentDate	0	0
EmailLogs	IX_EmailLogs_StepCompletion	NONCLUSTERED	0	0	5	EmailLogID	0	1
EmailLogs	PK__EmailLog__E8CB41EC65217CB7	CLUSTERED	1	1	1	EmailLogID	0	0
Products	IX_Products_Name	NONCLUSTERED	0	0	1	ProductName	0	0
Products	IX_Products_Name	NONCLUSTERED	0	0	2	ProductID	0	1
Products	IX_Products_Name	NONCLUSTERED	0	0	3	ProductDescription	0	1
Products	PK__Products__B40CC6EDE20C3F10	CLUSTERED	1	1	1	ProductID	0	0
Sequences	idx_Sequences_Keys	NONCLUSTERED	0	0	1	Replied	0	0
Sequences	idx_Sequences_Keys	NONCLUSTERED	0	0	2	OptedOut	0	0
Sequences	idx_Sequences_Keys	NONCLUSTERED	0	0	3	SequenceID	0	0
Sequences	IX_Sequences_Contact_Campaign	NONCLUSTERED	0	0	1	ContactID	0	0
Sequences	IX_Sequences_Contact_Campaign	NONCLUSTERED	0	0	2	CampaignID	0	0
Sequences	IX_Sequences_Contact_Campaign	NONCLUSTERED	0	0	3	SequenceID	0	1
Sequences	IX_Sequences_Contact_Campaign	NONCLUSTERED	0	0	4	OptedOut	0	1
Sequences	IX_Sequences_Contact_Campaign	NONCLUSTERED	0	0	5	Replied	0	1
Sequences	IX_Sequences_Contact_Campaign	NONCLUSTERED	0	0	6	RepliedDate	0	1
Sequences	IX_Sequences_Contact_Campaign_Check	NONCLUSTERED	0	0	1	ContactID	0	0
Sequences	IX_Sequences_Contact_Campaign_Check	NONCLUSTERED	0	0	2	CampaignID	0	0
Sequences	IX_Sequences_Contact_Campaign_Check	NONCLUSTERED	0	0	3	SequenceID	0	1
Sequences	IX_Sequences_ContactID	NONCLUSTERED	0	0	1	ContactID	0	0
Sequences	IX_Sequences_ContactID	NONCLUSTERED	0	0	2	SequenceID	0	1
Sequences	IX_Sequences_OptedOutReplied	NONCLUSTERED	0	0	1	OptedOut	0	0
Sequences	IX_Sequences_OptedOutReplied	NONCLUSTERED	0	0	2	Replied	0	0
Sequences	IX_Sequences_OptedOutReplied	NONCLUSTERED	0	0	3	SequenceID	0	1
Sequences	IX_Sequences_OptedOutReplied	NONCLUSTERED	0	0	4	ContactID	0	1
Sequences	IX_Sequences_OptedOutReplied	NONCLUSTERED	0	0	5	CampaignID	0	1
Sequences	PK__Sequence__BAD614F1701A473F	CLUSTERED	1	1	1	SequenceID	0	0
Sequences	UQ_Sequences_Token	NONCLUSTERED	1	0	1	Token	0	0