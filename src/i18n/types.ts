import type { ActiveLanguage, ExpenseCategory, LanguageOption } from '../types.ts';

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: 'hi',
    nativeName: 'हिंदी',
    englishName: 'Hindi',
    speechLocale: 'hi-IN',
    isSupported: true,
    sttSupported: true,
    aiSupported: true,
  },
  {
    code: 'bn',
    nativeName: 'বাংলা',
    englishName: 'Bengali',
    speechLocale: 'bn-IN',
    isSupported: true,
    sttSupported: true,
    aiSupported: true,
  },
  {
    code: 'gu',
    nativeName: 'ગુજરાતી',
    englishName: 'Gujarati',
    speechLocale: 'gu-IN',
    isSupported: true,
    sttSupported: true,
    aiSupported: true,
  },
  {
    code: 'mr',
    nativeName: 'मराठी',
    englishName: 'Marathi',
    speechLocale: 'mr-IN',
    isSupported: true,
    sttSupported: true,
    aiSupported: true,
  },
  {
    code: 'ta',
    nativeName: 'தமிழ்',
    englishName: 'Tamil',
    speechLocale: 'ta-IN',
    isSupported: true,
    sttSupported: true,
    aiSupported: true,
  },
  {
    code: 'te',
    nativeName: 'తెలుగు',
    englishName: 'Telugu',
    speechLocale: 'te-IN',
    isSupported: true,
    sttSupported: true,
    aiSupported: true,
  },
  {
    code: 'kn',
    nativeName: 'ಕನ್ನಡ',
    englishName: 'Kannada',
    speechLocale: 'kn-IN',
    isSupported: true,
    sttSupported: true,
    aiSupported: true,
  },
  {
    code: 'ml',
    nativeName: 'മലയാളം',
    englishName: 'Malayalam',
    speechLocale: 'ml-IN',
    isSupported: true,
    sttSupported: true,
    aiSupported: true,
  },
  {
    code: 'or',
    nativeName: 'ଓଡ଼ିଆ',
    englishName: 'Odia',
    speechLocale: 'or-IN',
    isSupported: true,
    sttSupported: true,
    aiSupported: true,
  },
  {
    code: 'pa',
    nativeName: 'ਪੰਜਾਬੀ',
    englishName: 'Punjabi',
    speechLocale: 'pa-IN',
    isSupported: true,
    sttSupported: true,
    aiSupported: true,
  },
  {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    speechLocale: 'en-IN',
    isSupported: true,
    sttSupported: true,
    aiSupported: true,
  },
];

export const VALID_LANGUAGE_CODES: ReadonlySet<string> = new Set(
  LANGUAGE_OPTIONS.map((o) => o.code),
);

export function getLanguageOption(lang: ActiveLanguage): LanguageOption {
  return LANGUAGE_OPTIONS.find((o) => o.code === lang) ?? LANGUAGE_OPTIONS[0];
}

export interface TranslationBundle {
  appName: string;
  tagline: string;
  welcomeTitle: string;
  welcomeSubtitle: string;
  chooseLanguageLabel: string;
  readyStatusLabel: string;
  plannedStatusLabel: string;
  plannedLanguageNotice: (langName: string) => string;
  sttStatusReady: string;
  ttsStatusAvailable: string;
  ttsStatusUnavailable: string;
  languageCapabilityNote: string;
  continueBtn: string;
  navHome: string;
  navDiary: string;
  navSummary: string;
  navSettings: string;
  greetingTitle: string;
  greetingSubtitle: string;
  speakButtonLabel: string;
  speakButtonHint: string;
  totalAgreedLabel: string;
  totalReceivedLabel: string;
  totalPendingLabel: string;
  recentWorkTitle: string;
  viewAllWorkBtn: string;
  viewPaymentsBtn: string;
  viewSummaryBtn: string;
  emptyDiaryTitle: string;
  emptyDiaryBody: string;
  emptyDiaryAction: string;
  voiceModalTitle: string;
  voicePromptHint: string;
  voiceExampleLabel: string;
  voiceExampleNewWork: string;
  voiceExamplePayment: string;
  tapToSpeak: string;
  recordingState: string;
  stopRecordingBtn: string;
  processingVoiceState: string;
  understandingWorkState: string;
  pleaseTryAgain: string;
  recordAgainBtn: string;
  recognisedTextLabel: string;
  understandTextBtn: string;
  manualEntryBtn: string;
  manualEntryTitle: string;
  manualInputPlaceholder: string;
  micDeniedTitle: string;
  micDeniedBody: string;
  micUnavailableBody: string;
  audioUnclearTitle: string;
  audioUnclearBody: string;
  serviceErrorTitle: string;
  retryBtn: string;
  demoSectionLabel: string;
  demoSectionNote: string;
  demoScenario1Label: string;
  demoScenario1Text: string;
  demoScenario2Label: string;
  demoScenario2Text: string;
  clarifyTitle: string;
  selectWorkEntryTitle: string;
  pendingBalanceShort: string;
  confirmWorkTitle: string;
  confirmPaymentTitle: string;
  customerLabel: string;
  workCompletedLabel: string;
  quantityLabel: string;
  dateLabel: string;
  totalAmountLabel: string;
  moneyReceivedLabel: string;
  moneyRemainingLabel: string;
  previousReceivedLabel: string;
  additionalPaymentLabel: string;
  newTotalReceivedLabel: string;
  advanceDefaultNote: string;
  confirmAndSaveBtn: string;
  savingBtn: string;
  editDetailsBtn: string;
  doneEditingBtn: string;
  listenAgainBtn: string;
  stopSpeakingBtn: string;
  spokenMessageTitle: string;
  ttsUnavailableNotice: string;
  saveSuccessWork: (customer: string, pending: number) => string;
  saveSuccessPayment: (customer: string, amount: number, pending: number) => string;
  spokenWorkConfirmation: (params: {
    customer: string;
    work: string;
    total: number;
    received: number;
    pending: number;
  }) => string;
  spokenPaymentConfirmation: (params: {
    customer: string;
    additional: number;
    totalReceived: number;
    pending: number;
  }) => string;
  diaryTitle: string;
  tabWorkRecords: string;
  tabPaymentHistory: string;
  filterAll: string;
  filterPending: string;
  filterPaid: string;
  statusPaid: string;
  statusPartiallyPaid: string;
  statusPending: string;
  noMatchingRecords: string;
  recordDetailsTitle: string;
  addPaymentBtn: string;
  paymentsForWorkTitle: string;
  initialAdvanceLabel: string;
  additionalPaymentTypeLabel: string;
  shareSummaryBtn: string;
  copiedNotice: string;
  sharePersonalNote: string;
  closeBtn: string;
  monthlySummaryTitle: string;
  selectMonthLabel: string;
  entriesCountLabel: string;
  paidEntriesCountLabel: string;
  hearSummaryBtn: string;
  spokenMonthlySummary: (params: {
    monthName: string;
    totalAgreed: number;
    totalReceived: number;
    totalPending: number;
    entryCount: number;
    paidCount: number;
  }) => string;
  exportRecordsBtn: string;
  settingsTitle: string;
  languageSettingsTitle: string;
  languageSettingsDesc: string;
  languageSupportInfoTitle: string;
  resetDemoTitle: string;
  resetDemoDesc: string;
  resetDemoBtn: string;
  resetConfirmTitle: string;
  resetConfirmBody: string;
  resetConfirmYes: string;
  cancelBtn: string;
  resetSuccessMsg: string;
  privacyTitle: string;
  privacyPoints: string[];
  validationErrorRequired: string;
  validationErrorAmounts: string;
  // Two Dashboards + Customer Management + Business Finances + Expense Management
  navCustomers: string;
  navBusinessFinances: string;
  customerDashboardTitle: string;
  customerDashboardSubtitle: string;
  businessFinancesTitle: string;
  businessFinancesSubtitle: string;
  totalCustomersLabel: string;
  customerSearchPlaceholder: string;
  filterPartiallyPaid: string;
  statusNotPaid: string;
  customerLedgerTitle: string;
  ordersCountLabel: string;
  lastOrderLabel: string;
  customerOrdersTitle: string;
  customerPaymentsHistoryTitle: string;
  noCustomersFound: string;
  backToCustomersBtn: string;
  ownerTotalEarningsLabel: string;
  ownerMoneyReceivedLabel: string;
  ownerOutstandingLabel: string;
  ownerTotalExpensesLabel: string;
  ownerNetCashLabel: string;
  ownerEstimatedProfitLabel: string;
  estimatedProfitBadge: string;
  estimatedProfitNote: string;
  netCashNote: string;
  addExpenseBtn: string;
  addExpenseVoiceBtn: string;
  addExpenseManualBtn: string;
  expenseHistoryTitle: string;
  noExpensesYet: string;
  confirmExpenseTitle: string;
  editExpenseTitle: string;
  expenseCategoryLabel: string;
  expenseDescriptionLabel: string;
  expenseAmountLabel: string;
  paymentMethodLabel: string;
  paymentMethodOptionalPlaceholder: string;
  editBtn: string;
  deleteExpenseBtn: string;
  deleteExpenseConfirmTitle: string;
  deleteExpenseConfirmBody: string;
  deleteConfirmYes: string;
  saveSuccessExpense: (desc: string, amount: number) => string;
  expenseUpdatedMsg: string;
  expenseDeletedMsg: string;
  spokenExpenseConfirmation: (params: {
    categoryLabel: string;
    description: string;
    amount: number;
    date: string;
  }) => string;
  expenseCategories: Record<ExpenseCategory, string>;
  voiceModeOrder: string;
  voiceModePayment: string;
  voiceModeExpense: string;
  voicePromptHintExpense: string;
  voiceExampleExpense: string;
  manualInputPlaceholderExpense: string;
  demoScenario3Label: string;
  demoScenario3Text: string;
  // Authentication & Private Worker Accounts
  greetingWorker: (name: string) => string;
  authTabLogin: string;
  authTabRegister: string;
  authLoginTitle: string;
  authLoginSubtitle: string;
  authRegisterTitle: string;
  authRegisterSubtitle: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  identifierLabel: string;
  identifierPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  passwordHint: string;
  showPasswordLabel: string;
  hidePasswordLabel: string;
  loginBtn: string;
  loggingInBtn: string;
  registerBtn: string;
  creatingAccountBtn: string;
  forgotPasswordBtn: string;
  forgotPasswordTitle: string;
  forgotPasswordBody: string;
  logoutBtn: string;
  loggedInAsLabel: string;
  accountSectionTitle: string;
  changePasswordTitle: string;
  currentPasswordLabel: string;
  newPasswordLabel: string;
  updatePasswordBtn: string;
  passwordUpdatedMsg: string;
  registerSuccessMsg: string;
  loginSuccessMsg: (name: string) => string;
  logoutSuccessMsg: string;
  authValidationName: string;
  authValidationIdentifier: string;
  authValidationPassword: string;
  storageInfoTitle: string;
  storageInfoBody: string;
}
