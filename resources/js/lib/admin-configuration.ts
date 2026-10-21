export const configurationLabels: Record<string, string> = {
    general: 'General',
    authentication: 'Authentication & Security',
    users: 'User management',
    localization: 'Localization',
    notifications: 'Notifications',
    health_maintenance: 'Health & Maintenance',
};

export const configurationChoices: Record<string, string[]> = {
    'general.default_landing_page': ['welcome', 'dashboard'],
    'general.admin_theme': ['system', 'light', 'dark'],
    'localization.language': ['en', 'id'],
    'localization.date_format': ['Y-m-d', 'd/m/Y', 'm/d/Y'],
    'localization.time_format': ['H:i', 'h:i A'],
    'localization.number_format': ['1,234.56', '1.234,56', '1 234,56'],
    'localization.currency_display': ['symbol', 'code'],
};
