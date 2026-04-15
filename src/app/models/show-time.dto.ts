export interface ShowTimeDTO {
  showTimeId: number;
  showId: number;
  showName: string;
  showType: string;
  showCategory: string;
  showLanguage: string;
  showDate: string;    // yyyy-MM-dd (from LocalDate)
  startTime: string;   // HH:mm:ss (from LocalTime)
  endTime: string;     // HH:mm:ss (from LocalTime)
  maxSeats: number;
  auditoriumId: number;
  createdAt: string;   // ISO string from LocalDateTime
  status: string;      // A or I
}
