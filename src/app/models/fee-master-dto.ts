export interface Fee {
    feeConfigurationId: number;
    createdAt: string;
    feeAmount: number;            // fee amount
    status: string;               // 'A' or 'I'
    bookingCategoryId: number;    // booking category ID
    showId: number;               // show ID
    bookingCategoryName: string;    
      discountCategoryName: string;             // Show Time
    showName: string;               //Show Name
    showCategory: string;               // Show Category
    showLanguage: string;               // Show Langauage
    showType: string;               // Show Type

}
