import { addDays, startOfWeek, todayISO } from './format'

// All demo phone numbers use the fictitious 05xxxxxxxx pattern used in the PRD examples.
export function buildSeed() {
  const today = todayISO()
  const weekStart = startOfWeek(today)

  const tracks = [
    { id: 'trk-sport', name: 'المسار الرياضي', ageGroup: '9-14 سنة', capacity: 60 },
    { id: 'trk-robot', name: 'مسار الروبوت والعلوم', ageGroup: '10-15 سنة', capacity: 40 },
    { id: 'trk-horse', name: 'مسار الفروسية', ageGroup: '11-16 سنة', capacity: 24 },
    { id: 'trk-culture', name: 'المسار الثقافي', ageGroup: '8-13 سنة', capacity: 45 },
  ]

  const program = {
    id: 'prog-2026-summer',
    name: 'الدورة الصيفية 2026',
    startDate: addDays(today, -21),
    endDate: addDays(today, 21),
  }

  const staff = [
    {
      id: 'staff-khaled',
      name: 'أ. خالد الحربي',
      nameEn: 'Khaled Al-Harbi',
      specialty: 'مشرف المسار الرياضي',
      roleLabel: 'مشرف',
      trackId: 'trk-sport',
      phone: '0501112223',
      avatarColor: '#0B6E5F',
      officeHours: 'الأحد - الخميس، 8ص - 1ظ',
    },
    {
      id: 'staff-sara',
      name: 'أ. سارة العتيبي',
      nameEn: 'Sara Al-Otaibi',
      specialty: 'مشرفة مسار الروبوت والعلوم',
      roleLabel: 'مشرف',
      trackId: 'trk-robot',
      phone: '0501112224',
      avatarColor: '#F1731F',
      officeHours: 'الأحد - الخميس، 9ص - 2ظ',
    },
    {
      id: 'staff-fahad',
      name: 'أ. فهد الدوسري',
      nameEn: 'Fahad Al-Dosari',
      specialty: 'مدرب الفروسية',
      roleLabel: 'مدرب',
      trackId: 'trk-horse',
      phone: '0501112225',
      avatarColor: '#16A34A',
      officeHours: 'الأحد - الثلاثاء، 4ع - 7م',
    },
    {
      id: 'staff-noura',
      name: 'أ. نورة القحطاني',
      nameEn: 'Noura Al-Qahtani',
      specialty: 'مسؤولة تشغيل النادي',
      roleLabel: 'إدارة',
      trackId: null,
      phone: '0500000099',
      avatarColor: '#5B6470',
      officeHours: 'يومياً 8ص - 3ظ',
      isAdmin: true,
    },
  ]

  const groups = [
    { id: 'grp-falcons', name: 'مجموعة الصقور', trackId: 'trk-sport', staffId: 'staff-khaled', traineeIds: ['tr-mohammed', 'tr-sultan'] },
    { id: 'grp-innovators', name: 'مجموعة المبتكرين', trackId: 'trk-robot', staffId: 'staff-sara', traineeIds: ['tr-lama'] },
    { id: 'grp-riders', name: 'مجموعة الفوارس', trackId: 'trk-horse', staffId: 'staff-fahad', traineeIds: ['tr-faisal'] },
  ]

  const trainees = [
    {
      id: 'tr-mohammed',
      name: 'محمد أبو سعود',
      nameEn: 'Mohammed Abusaud',
      dob: '2014-03-12',
      nationalId: '1099887766',
      phone: '0502223301',
      photo: null,
      color: '#0B6E5F',
      trackId: 'trk-sport',
      groupId: 'grp-falcons',
      guardianIds: ['g-abusaud'],
      healthNotes: 'حساسية من الفول السوداني',
      emergencyContact: '0509998888 (الوالدة)',
      badgeIds: [],
      publicConsent: true,
    },
    {
      id: 'tr-sultan',
      name: 'سلطان أبو سعود',
      nameEn: 'Sultan Abusaud',
      dob: '2016-07-02',
      nationalId: '1099887767',
      phone: '0502223302',
      photo: null,
      color: '#F1731F',
      trackId: 'trk-sport',
      groupId: 'grp-falcons',
      guardianIds: ['g-abusaud'],
      healthNotes: '',
      emergencyContact: '0509998888 (الوالدة)',
      badgeIds: [],
      publicConsent: true,
    },
    {
      id: 'tr-lama',
      name: 'لمى الشهري',
      nameEn: 'Lama Al-Shehri',
      dob: '2013-11-20',
      nationalId: '1099887799',
      phone: '0502223303',
      photo: null,
      color: '#8B5CF6',
      trackId: 'trk-robot',
      groupId: 'grp-innovators',
      guardianIds: ['g-shehri'],
      healthNotes: '',
      emergencyContact: '0507776655 (الوالد)',
      badgeIds: [],
      publicConsent: false,
    },
    {
      id: 'tr-faisal',
      name: 'فيصل الغامدي',
      nameEn: 'Faisal Al-Ghamdi',
      dob: '2012-05-08',
      nationalId: '1099887811',
      phone: '0502223304',
      photo: null,
      color: '#16A34A',
      trackId: 'trk-horse',
      groupId: 'grp-riders',
      guardianIds: ['g-ghamdi'],
      healthNotes: '',
      emergencyContact: '0506665544 (الوالد)',
      badgeIds: [],
      publicConsent: true,
    },
  ]

  const guardians = [
    {
      id: 'g-abusaud',
      name: 'سعود أبو سعود',
      nameEn: 'Saud Abusaud',
      phone: '0500000001',
      email: 'saud.abusaud@example.com',
      relation: 'الأب',
      traineeIds: ['tr-mohammed', 'tr-sultan'],
      privacy: { publishInHonorBoard: true, notifyAttendance: true, notifySms: true },
    },
    {
      id: 'g-shehri',
      name: 'هند الشهري',
      nameEn: 'Hind Al-Shehri',
      phone: '0500000002',
      email: 'hind.shehri@example.com',
      relation: 'الأم',
      traineeIds: ['tr-lama'],
      privacy: { publishInHonorBoard: false, notifyAttendance: true, notifySms: false },
    },
    {
      id: 'g-ghamdi',
      name: 'بندر الغامدي',
      nameEn: 'Bandar Al-Ghamdi',
      phone: '0500000003',
      email: 'bandar.ghamdi@example.com',
      relation: 'الأب',
      traineeIds: ['tr-faisal'],
      privacy: { publishInHonorBoard: true, notifyAttendance: true, notifySms: true },
    },
  ]

  const sessionsTemplate = [
    { title: 'الطابور الصباحي', startTime: '07:30', endTime: '07:50', isBreak: false, room: 'الساحة الرئيسية', groupId: null, staffId: null, tools: [] },
    { title: 'تدريب كرة القدم', startTime: '08:00', endTime: '09:00', isBreak: false, room: 'الملعب رقم 1', groupId: 'grp-falcons', staffId: 'staff-khaled', tools: ['حذاء رياضي', 'زجاجة ماء'] },
    { title: 'ورشة الروبوت', startTime: '08:00', endTime: '09:30', isBreak: false, room: 'مختبر الابتكار', groupId: 'grp-innovators', staffId: 'staff-sara', tools: ['حاسوب محمول (إن وجد)'] },
    { title: 'استراحة وإفطار', startTime: '09:30', endTime: '10:00', isBreak: true, room: 'القاعة المظللة', groupId: null, staffId: null, tools: [] },
    { title: 'سباحة', startTime: '10:00', endTime: '11:00', isBreak: false, room: 'المسبح', groupId: 'grp-falcons', staffId: 'staff-khaled', tools: ['ملابس سباحة', 'منشفة'] },
    { title: 'برمجة تطبيقات', startTime: '10:00', endTime: '11:30', isBreak: false, room: 'مختبر الابتكار', groupId: 'grp-innovators', staffId: 'staff-sara', tools: [] },
    { title: 'صلاة الظهر واستراحة', startTime: '11:30', endTime: '12:15', isBreak: true, room: 'المصلى', groupId: null, staffId: null, tools: [] },
    { title: 'فروسية أساسيات', startTime: '12:15', endTime: '13:15', isBreak: false, room: 'الميدان', groupId: 'grp-riders', staffId: 'staff-fahad', tools: ['خوذة الأمان'] },
    { title: 'أعمال يدوية', startTime: '12:15', endTime: '13:00', isBreak: false, room: 'قاعة الفنون', groupId: 'grp-falcons', staffId: 'staff-khaled', tools: [] },
  ]

  const sessions = []
  let sid = 1
  for (let day = 0; day < 5; day++) {
    const date = addDays(weekStart, day)
    for (const t of sessionsTemplate) {
      // vary program slightly by day so the week isn't identical
      if (t.groupId === 'grp-riders' && day % 2 === 1) continue
      sessions.push({ id: `sess-${sid++}`, date, ...t })
    }
  }

  // Attendance for the last ~21 days for the two children of the primary guardian
  const attendanceRecords = []
  let aid = 1
  for (let offset = 21; offset >= 1; offset--) {
    const date = addDays(today, -offset)
    const dow = new Date(date + 'T00:00:00').getDay()
    if (dow === 5 || dow === 6) continue // weekend
    const recorderByTrainee = {
      'tr-mohammed': 'staff-khaled',
      'tr-sultan': 'staff-khaled',
      'tr-lama': 'staff-sara',
      'tr-faisal': 'staff-fahad',
    }
    for (const traineeId of ['tr-mohammed', 'tr-sultan', 'tr-lama', 'tr-faisal']) {
      const roll = Math.random()
      let status = 'present'
      if (roll > 0.92) status = 'absent'
      else if (roll > 0.82) status = 'late'
      attendanceRecords.push({
        id: `att-${aid++}`,
        traineeId,
        date,
        status,
        checkIn: status === 'absent' ? null : status === 'late' ? '08:24' : '07:48',
        checkOut: status === 'absent' ? null : '13:30',
        recordedBy: recorderByTrainee[traineeId],
      })
    }
  }

  const permissionRequests = [
    {
      id: 'perm-1',
      traineeId: 'tr-mohammed',
      guardianId: 'g-abusaud',
      type: 'انصراف مبكر',
      fromDate: addDays(today, -3),
      toDate: addDays(today, -3),
      time: '11:00',
      reason: 'موعد طبي عائلي مسبق',
      receiverName: 'سعود أبو سعود',
      receiverRelation: 'الأب',
      receiverId: '1088776655',
      status: 'executed',
      rejectReason: null,
      qrCode: null,
      qrExpiresAt: null,
      createdAt: new Date(new Date(addDays(today, -3)).getTime()).toISOString(),
      auditTrail: [
        { action: 'إنشاء الطلب', by: 'سعود أبو سعود (ولي الأمر)', at: addDays(today, -3) + 'T07:15:00' },
        { action: 'اعتماد الطلب', by: 'أ. نورة القحطاني (الإدارة)', at: addDays(today, -3) + 'T07:40:00' },
        { action: 'تسليم المتدرب', by: 'أمن البوابة', at: addDays(today, -3) + 'T11:02:00' },
      ],
    },
    {
      id: 'perm-2',
      traineeId: 'tr-sultan',
      guardianId: 'g-abusaud',
      type: 'إذن مؤقت والعودة',
      fromDate: today,
      toDate: today,
      time: '12:30',
      reason: 'موعد أسنان قريب من النادي، سيعود خلال ساعة',
      receiverName: 'سعود أبو سعود',
      receiverRelation: 'الأب',
      receiverId: '1088776655',
      status: 'pending',
      rejectReason: null,
      qrCode: null,
      qrExpiresAt: null,
      createdAt: new Date().toISOString(),
      auditTrail: [{ action: 'إنشاء الطلب', by: 'سعود أبو سعود (ولي الأمر)', at: new Date().toISOString() }],
    },
  ]

  const appointments = [
    {
      id: 'apt-1',
      guardianId: 'g-abusaud',
      staffId: 'staff-khaled',
      traineeId: 'tr-mohammed',
      date: addDays(today, 2),
      slot: '09:00',
      type: 'حضوري',
      reason: 'مناقشة تطور محمد في التدريب الرياضي',
      status: 'confirmed',
      summary: null,
    },
    {
      id: 'apt-2',
      guardianId: 'g-abusaud',
      staffId: 'staff-khaled',
      traineeId: 'tr-sultan',
      date: addDays(today, -5),
      slot: '10:00',
      type: 'هاتفي',
      reason: 'استفسار عن مواعيد السباحة',
      status: 'completed',
      summary: 'تم توضيح جدول السباحة الأسبوعي وتأكيد التزام سلطان الجيد.',
    },
  ]

  const trips = [
    {
      id: 'trip-science',
      title: 'رحلة علمية — مركز العلوم والتقنية',
      type: 'علمية',
      destination: 'مركز العلوم والتقنية، الرياض',
      date: addDays(today, 6),
      departTime: '08:00',
      returnTime: '14:00',
      cost: 0,
      capacity: 40,
      staffId: 'staff-sara',
      tools: ['قبعة', 'زجاجة ماء', 'دفتر ملاحظات'],
      status: 'upcoming',
    },
    {
      id: 'trip-water',
      title: 'رحلة ترفيهية — المنتزه المائي',
      type: 'ترفيهية',
      destination: 'المنتزه المائي، الرياض',
      date: addDays(today, 13),
      departTime: '08:30',
      returnTime: '15:30',
      cost: 60,
      capacity: 50,
      staffId: 'staff-khaled',
      tools: ['ملابس سباحة', 'واقي شمس', 'منشفة'],
      status: 'upcoming',
    },
    {
      id: 'trip-desert',
      title: 'رحلة ثقافية — الدرعية التاريخية',
      type: 'ثقافية',
      destination: 'حي الطريف، الدرعية',
      date: addDays(today, -9),
      departTime: '08:00',
      returnTime: '13:00',
      cost: 0,
      capacity: 45,
      staffId: 'staff-noura',
      tools: ['حذاء مريح'],
      status: 'past',
    },
  ]

  const tripApprovals = [
    {
      id: 'ta-1',
      tripId: 'trip-science',
      traineeId: 'tr-mohammed',
      status: 'approved',
      requestedBy: 'guardian',
      healthNotes: 'حساسية من الفول السوداني',
      signedAt: addDays(today, -1) + 'T20:10:00',
    },
    {
      id: 'ta-2',
      tripId: 'trip-desert',
      traineeId: 'tr-mohammed',
      status: 'approved',
      requestedBy: 'guardian',
      healthNotes: '',
      signedAt: addDays(today, -12) + 'T18:00:00',
    },
    {
      id: 'ta-3',
      tripId: 'trip-desert',
      traineeId: 'tr-sultan',
      status: 'approved',
      requestedBy: 'guardian',
      healthNotes: '',
      signedAt: addDays(today, -12) + 'T18:00:00',
    },
    {
      id: 'ta-4',
      tripId: 'trip-water',
      traineeId: 'tr-sultan',
      status: 'requested',
      requestedBy: 'trainee',
      healthNotes: '',
      signedAt: null,
    },
  ]

  const newsPosts = [
    {
      id: 'news-1',
      title: 'تعميم عاجل: تعديل موعد الانصراف يوم الخميس',
      content:
        'نظراً لإقامة حفل ختام الأسبوع الرياضي، سيكون موعد الانصراف يوم الخميس القادم الساعة 1:00 ظهراً بدلاً من 1:30. نرجو من أولياء الأمور مراعاة ذلك عند تنسيق الاستلام.',
      category: 'تعاميم عاجلة',
      image: null,
      urgent: true,
      targetTrack: null,
      publishedAt: addDays(today, -1) + 'T16:00:00',
    },
    {
      id: 'news-2',
      title: 'انطلاق فعالية "أسبوع الابتكار" في مسار الروبوت',
      content:
        'يسر إدارة نادي جياد الإعلان عن انطلاق فعالية أسبوع الابتكار، حيث سيعرض متدربو مسار الروبوت والعلوم مشاريعهم أمام أولياء الأمور يوم الخميس القادم في القاعة الرئيسية.',
      category: 'فعاليات',
      image: null,
      urgent: false,
      targetTrack: 'trk-robot',
      publishedAt: addDays(today, -2) + 'T10:00:00',
    },
    {
      id: 'news-3',
      title: 'تذكير: استكمال بيانات الطوارئ الصحية',
      content:
        'نرجو من جميع أولياء الأمور التأكد من تحديث بيانات الطوارئ الصحية لأبنائهم من خلال الملف الشخصي داخل التطبيق قبل المشاركة في أي رحلة ميدانية.',
      category: 'إعلانات',
      image: null,
      urgent: false,
      targetTrack: null,
      publishedAt: addDays(today, -4) + 'T09:00:00',
    },
    {
      id: 'news-4',
      title: 'نادي جياد يحقق المركز الأول في بطولة الصيف الرياضية',
      content:
        'تهانينا لمتدربي المسار الرياضي على تحقيق المركز الأول في بطولة الأندية الصيفية بالمنطقة. فخورون بكم يا أبطال!',
      category: 'أخبار النادي',
      image: null,
      urgent: false,
      targetTrack: 'trk-sport',
      publishedAt: addDays(today, -7) + 'T12:30:00',
    },
  ]

  const badges = [
    { id: 'badge-discipline', name: 'الانضباط', icon: 'ShieldCheck', color: '#0B6E5F', description: 'الالتزام بالحضور والمواعيد طوال الفترة' },
    { id: 'badge-track', name: 'التميز في المسار', icon: 'Star', color: '#F1731F', description: 'أداء متميز في أنشطة المسار' },
    { id: 'badge-team', name: 'روح الفريق', icon: 'Users', color: '#16A34A', description: 'تعاون ملحوظ مع زملاء المجموعة' },
    { id: 'badge-creative', name: 'الإبداع', icon: 'Sparkles', color: '#8B5CF6', description: 'فكرة أو عمل إبداعي مميز' },
    { id: 'badge-reader', name: 'القارئ المتميز', icon: 'BookOpen', color: '#0EA5E9', description: 'تميّز في الأنشطة الثقافية والقرائية' },
    { id: 'badge-athlete', name: 'البطل الرياضي', icon: 'Trophy', color: '#E0A21B', description: 'إنجاز رياضي بارز خلال الموسم' },
  ]

  const badgeAwards = [
    { id: 'award-1', badgeId: 'badge-discipline', traineeId: 'tr-mohammed', reason: 'حضور كامل دون تأخير لمدة ثلاثة أسابيع', awardedAt: addDays(today, -5), period: 'الأسبوع الثالث' },
    { id: 'award-2', badgeId: 'badge-athlete', traineeId: 'tr-mohammed', reason: 'الهداف الأول في دوري كرة القدم الداخلي', awardedAt: addDays(today, -10), period: 'الأسبوع الثاني' },
    { id: 'award-3', badgeId: 'badge-team', traineeId: 'tr-sultan', reason: 'مساعدة زملائه في تمارين السباحة الجماعية', awardedAt: addDays(today, -2), period: 'الأسبوع الرابع' },
    { id: 'award-4', badgeId: 'badge-creative', traineeId: 'tr-lama', reason: 'تصميم مجسم روبوت مبتكر لجمع القمامة', awardedAt: addDays(today, -1), period: 'الأسبوع الرابع' },
  ]

  const conversations = [
    { id: 'conv-1', guardianId: 'g-abusaud', staffId: 'staff-khaled' },
    { id: 'conv-2', guardianId: 'g-abusaud', staffId: 'staff-noura' },
    { id: 'conv-3', guardianId: 'g-shehri', staffId: 'staff-sara' },
  ]

  const messages = [
    { id: 'msg-1', conversationId: 'conv-1', senderRole: 'guardian', text: 'السلام عليكم أستاذ خالد، هل يحتاج محمد لإحضار أدوات إضافية غداً؟', sentAt: addDays(today, -1) + 'T19:30:00', readAt: addDays(today, -1) + 'T20:00:00' },
    { id: 'msg-2', conversationId: 'conv-1', senderRole: 'staff', text: 'وعليكم السلام، فقط حذاء رياضي وزجاجة ماء إضافية بسبب الحرارة.', sentAt: addDays(today, -1) + 'T20:05:00', readAt: addDays(today, -1) + 'T20:10:00' },
    { id: 'msg-3', conversationId: 'conv-1', senderRole: 'guardian', text: 'تمام، شاكرين تعاونكم 🌟', sentAt: addDays(today, -1) + 'T20:11:00', readAt: null },
    { id: 'msg-4', conversationId: 'conv-2', senderRole: 'staff', text: 'تذكير: رحلة مركز العلوم تتطلب موافقتكم قبل يوم الخميس.', sentAt: addDays(today, -2) + 'T09:00:00', readAt: addDays(today, -2) + 'T11:00:00' },
  ]

  const notifications = [
    { id: 'ntf-1', userId: 'g-abusaud', type: 'attendance', title: 'وصل محمد إلى النادي', body: 'تم تسجيل حضور محمد أبو سعود الساعة 7:48 ص', deepLink: '/app/attendance', read: true, createdAt: addDays(today, -0) + 'T07:48:00' },
    { id: 'ntf-2', userId: 'g-abusaud', type: 'permission', title: 'طلب استئذان قيد المراجعة', body: 'تم استلام طلب استئذان سلطان وسيصلكم رد قريباً', deepLink: '/app/permissions', read: false, createdAt: new Date().toISOString() },
    { id: 'ntf-3', userId: 'g-abusaud', type: 'news', title: 'تعميم عاجل جديد', body: 'تعديل موعد الانصراف يوم الخميس', deepLink: '/app/news', read: false, createdAt: addDays(today, -1) + 'T16:00:00' },
    { id: 'ntf-4', userId: 'g-abusaud', type: 'badge', title: 'وسام جديد لمحمد 🎉', body: 'حصل محمد على وسام الانضباط', deepLink: '/app/honor-board', read: false, createdAt: addDays(today, -5) + 'T15:00:00' },
    { id: 'ntf-5', userId: 'g-abusaud', type: 'trip', title: 'رحلة علمية جديدة متاحة', body: 'مركز العلوم والتقنية — يرجى تأكيد المشاركة', deepLink: '/app/trips', read: true, createdAt: addDays(today, -6) + 'T09:00:00' },
    {
      id: 'ntf-6',
      userId: 'g-abusaud',
      type: 'trip',
      title: 'سلطان يطلب المشاركة في رحلة',
      body: 'رحلة ترفيهية — المنتزه المائي — بانتظار موافقتك',
      deepLink: '/app/trips/trip-water',
      read: false,
      createdAt: addDays(today, -1) + 'T19:00:00',
    },
  ]

  return {
    version: 1,
    program,
    tracks,
    staff,
    groups,
    trainees,
    guardians,
    sessions,
    attendanceRecords,
    permissionRequests,
    appointments,
    trips,
    tripApprovals,
    newsPosts,
    badges,
    badgeAwards,
    conversations,
    messages,
    notifications,
  }
}
