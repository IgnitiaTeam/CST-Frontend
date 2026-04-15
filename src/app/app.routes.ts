import { Routes } from '@angular/router';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';
import { HolidayManagementComponent } from './admin-dashboard/holiday-management/holiday-management.component';
import { AddHolidayComponent } from './admin-dashboard/holiday-management/add-holiday/add-holiday.component';
import { ShowdayManagementComponent } from './admin-dashboard/showday-management/showday-management.component';
import { AddShowdayComponent } from './admin-dashboard/showday-management/add-showday/add-showday.component';
import { ManageShowTimeComponent } from './admin-dashboard/showday-management/manage-show-time/manage-show-time.component';
import { AddAdutoriumComponent } from './admin-dashboard/add-adutorium/add-adutorium.component';
import { AddFeeMasterComponent } from './admin-dashboard/add-fee-master/add-fee-master.component';
import { BookingCategoryMasterComponent } from './admin-dashboard/booking-category-master/booking-category-master.component';
import { ShowTimeMasterComponent } from './admin-dashboard/show-time-master/show-time-master.component';
import { AddShowWithShowTimeComponent } from './admin-dashboard/showday-management/add-show-with-show-time/add-show-with-show-time.component';
import { StaffDashboardComponent } from './staff-dashboard/staff-dashboard.component';
import { BookingComponent } from './staff-dashboard/booking/booking.component';
import { BookingDashbaordComponent } from './staff-dashboard/booking-dashbaord/booking-dashbaord.component';
import { SuperAdminComponent } from './super-admin/super-admin.component';
import { HomeComponent } from './home/home.component';
import { DiscountCategoryComponent } from './admin-dashboard/discount-category/discount-category.component';
import { roleGuard } from './services/role.guard';
import { FullBookingComponent } from './full-booking/full-booking.component';
import { PaymentLookupComponent } from './staff-dashboard/payment-lookup/payment-lookup.component';

import { PaymentSuccessComponent } from './staff-dashboard/payment-success/payment-success.component';
import { PaymentFailedComponent } from './staff-dashboard/payment-failed/payment-failed.component';

import { TickectComponent } from './tickect/tickect.component';
import { BookingWizardComponent } from './staff-dashboard/booking-wizard/booking-wizard.component';
import { BookingCancellationComponent } from './staff-dashboard/booking-cancellation/booking-cancellation.component';
import { BookingCancellationAdminApprovalComponent } from './admin-dashboard/booking-cancellation-admin-approval/booking-cancellation-admin-approval.component';
import { SpecialBookingReqStaffComponent } from './staff-dashboard/special-booking-req-staff/special-booking-req-staff.component';
import { SpecialBookingReqComponent } from './admin-dashboard/special-booking-req/special-booking-req.component';
import { BookingReportComponent } from './staff-dashboard/booking-report/booking-report.component';
import { FailedComponent } from './failed/failed.component';
import { DailyBookingReportComponent } from './staff-dashboard/daily-booking-report/daily-booking-report.component';
import { TransactionReportComponent } from './staff-dashboard/transaction-report/transaction-report.component';
import { ShowDetailsComponent } from './show-details/show-details.component';


export const routes: Routes = [
  
  
  {
    path: '',
    component: HomeComponent,
    title: 'Home - Indira Gandhi Planetarium'
  },
  {
    path: 'home',
    redirectTo: '',
    pathMatch: 'full'
  },
  {
    path: 'booking',
    component: BookingComponent,
    title: 'Book Tickets - Indira Gandhi Planetarium'
  },
  {
    path: 'about',
    redirectTo: '',
    pathMatch: 'full'
  },
  {
    path: 'booking-wizard',
    component: BookingWizardComponent
  },
  { path: 'full-booking', component: FullBookingComponent },
  {
    path: 'shows',
    redirectTo: '',
    pathMatch: 'full'
  },
  {
    path: 'super-admin',
    component: SuperAdminComponent,
    title: 'Super Admin - Indira Gandhi Planetarium'
  },
  
  //  { 
  //   path: 'booking', 
  //   loadComponent: () => import('./booking/booking.component').then(m => m.BookingComponent),
  //   title: 'Book Tickets - Indira Gandhi Planetarium'
  // },
  //  { 
  //   path: '', 
  //   loadComponent: () => import('./home/home.component').then(m => m.HomeComponent),
  //   title: 'Home - Indira Gandhi Planetarium'
  // },
  // {
  //   path: 'super-admin',
  //   loadComponent: () => import('./super-admin/super-admin.component').then(m => m.SuperAdminComponent),
  //   title: 'Super Admin - Indira Gandhi Planetarium'
  // },
  
    {
    path: 'ticket',
    component: TickectComponent,
    title: 'ConformTicket - Indira Gandhi Planetarium'
   },

    {
    path: 'show-details',
    component: ShowDetailsComponent,
    title: 'Show Details - Indira Gandhi Planetarium'
   },
     {
    path: 'failed',
    component: FailedComponent,
    title: 'Failed '
   },
  
  {
    path: 'admin-dashboard',
    component: AdminDashboardComponent,
  ///canActivate: [roleGuard],   // ✅ ADD THIS
  //data: { role: 'SUPER_ADMIN' },  // ✅ ADD THIS
    title: 'Admin Dashboard - Indira Gandhi Planetarium',
    children: [
      { path: '', redirectTo: 'admin-dashboard', pathMatch: 'full' },
      { path: 'holiday-management', component: HolidayManagementComponent },
      { path: 'showday-management', component: ShowdayManagementComponent },
      { path: 'add-adutorium', component: AddAdutoriumComponent },
      { path: 'add-fee-master', component: AddFeeMasterComponent },
      { path: 'show-time-master', component: ShowTimeMasterComponent },
      { path: 'booking-category-master', component: BookingCategoryMasterComponent },
      { path: 'discount-category', component: DiscountCategoryComponent },
      { path: 'holiday-management/add-holiday', component: AddHolidayComponent },
      { path: 'showday-management/add-showday', component: AddShowdayComponent },
      { path: 'showday-management/manage-show-time', component: ManageShowTimeComponent },
      { path: 'showday-management/add-show-with-show-time', component: AddShowWithShowTimeComponent },
       {path:'booking-cancellation-admin-approval',component:BookingCancellationAdminApprovalComponent},
       { path: 'special-booking-req', component: SpecialBookingReqComponent }
      
    ]
  }
  ,
  {
    path: 'staff-dashboard',
    component: StaffDashboardComponent,
    title: 'Staff Dashboard - Indira Gandhi Planetarium',
    // canActivate: [roleGuard],   // ✅ ADD THIS
  //data: { role: 'STAFF_AGENT' }, // ✅ ADD THIS
    children: [
      { path: 'booking', component: BookingComponent },
      { path: 'booking-dashbaord', component: BookingDashbaordComponent },
      { path: 'add-adutorium', component: AddAdutoriumComponent },
      { path: 'add-fee-master', component: AddFeeMasterComponent },
      { path: 'show-time-master', component: ShowTimeMasterComponent },
      { path: 'booking-category-master', component: BookingCategoryMasterComponent },
      { path: 'holiday-management/add-holiday', component: AddHolidayComponent },
      { path: 'showday-management/add-showday', component: AddShowdayComponent },
      { path: 'showday-management/manage-show-time', component: ManageShowTimeComponent },
      { path: 'showday-management/add-show-with-show-time', component: AddShowWithShowTimeComponent },
      { path: 'payment', component: PaymentLookupComponent },
      { path: 'special-booking-req', component: SpecialBookingReqComponent }, 
      { path: 'payment-success', component: PaymentSuccessComponent },
      { path: 'payment-failed', component: PaymentFailedComponent },
    { path: 'booking-cancellation', component: BookingCancellationComponent},
    { path: 'special-booking-req-staff', component: SpecialBookingReqStaffComponent }, 
    { path: 'booking-reports', component: BookingReportComponent },
    { path: 'daily-booking-reports', component: DailyBookingReportComponent },
    { path: 'transaction-reports', component: TransactionReportComponent },
    ]

  }


  // { 
  //   path: '**', 
  //   redirectTo: '', 
  //   pathMatch: 'full' 
  // }
];