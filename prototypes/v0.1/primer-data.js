/* CDKL5 缺乏症患儿家长工作台 · 原型 v0.1 · 疾病概要数据（36 号 · 四段固定）
 * ------------------------------------------------------------------
 * 病种：CDKL5 缺乏症（CDD）｜《第二批罕见病目录》序号 11｜
 *       《86 个罕见病病种诊疗指南（2025 年版）》第 11 章（目录载起始页 60）
 *
 * 唯一源约定：疾病概要内容唯一源 = 本文件自持四段，id 固定
 *   definition / evidence / landscape / trend（audit 与 check-primer-links 按此静态解析）。
 *
 * 三层信息边界（36 号 §2.2）：本概要整体属第 ② 层（解释）。
 *   · 不生成任何针对个人的判断；
 *   · 治疗全景只写"手段类别"（非肿瘤病种口径：不写药名 / 剂量 / 疗程 / 疗效排序 / 手术指征）；
 *   · "选哪一个"的固定出口原话照抄，见 landscape.exit 与 landscape.points。
 *
 * 排序口径（36 号 §2.2 登记的第二种，本仓在 docs/SPEC.md §9 声明选用）：
 *   "按受累器官与病情轻重排列" —— CDD 没有病期与治疗线序，不照抄肿瘤那句。
 *
 * 发展趋势（36 号 §2.3）只写已发生的事实，每条带日期或版本号。
 * 来源编号 S01–S11 见 research/SOURCES-LEDGER.md。
 *
 * 数据结构见 docs/36 §4.2；sources[] 与表格"原件"单元格共用字段：
 *   original / url / secondaryUrl / kind / page / note / nolink / entry
 *   kind 词表：pdf | fulltext | registry | dataset | hub
 * ------------------------------------------------------------------
 */
window.DISEASE_PRIMER = {
  brand: '小癫宝 CdklPal（占位名）',
  name: 'CDKL5 缺乏症',
  en: 'CDKL5 deficiency disorder（CDD）· 目录序号 11 · 指南第 11 章（起始页 60）',
  updated: '2026-11-25',

  sections: [
    /* ---------- ① 定义 ---------- */
    {
      id: 'definition',
      title: '定义',
      intro:
        'CDKL5 缺乏症（CDKL5 deficiency disorder，CDD）是一种婴儿期起病的罕见 X 连锁显性遗传病。'
        + '指南（2025 年版第 11 章）的原文表述是「严重且罕见的 X 连锁显性遗传病」，其特点是早发的、'
        + '难以控制的癫痫发作与全面发育迟缓——早发且难治性癫痫是核心症状，'
        + '发育方面涉及认知、运动、语言、行为与视觉功能。',
      points: [
        '病因：位于 X 染色体 Xp22 的 CDKL5 基因突变或缺失所致。该基因约 240 kb、含 24 个外显子，'
          + '编码含 1030 个氨基酸的蛋白；N 端具激酶活性，C 端主要起调节作用；蛋白在大脑皮质、小脑、'
          + '海马区与脑干广泛分布，参与神经突触形成。',
        '流行病学：发病率为 1/(40 000～60 000) 活产儿；X 连锁显性遗传；女性与男性患者比例为 4∶1。'
          + '指南给出的解释是：女性患儿体内约 50% 细胞表达野生型基因，男性患儿无功能性表达，'
          + '故胚胎成活率低、活产表型重。',
        '临床核心（指南原文口径）：癫痫发作中位起病年龄 6 周，90% 的病例在 3 个月以内起病；'
          + '发作类型多样，指南按三个阶段描述病程；大多数患者每日均有发作，'
          + '仅不到半数曾出现长达 2 个月或更长时间的无发作期。',
        '发育与共病（指南原文口径）：起病时头围正常，后逐渐出现小头畸形；'
          + '皮质性视觉受损，常缺乏眼神交流、追视不佳；存在广泛肌张力低下；'
          + '最终能独立行走和说单字/词的患者不足四分之一；可伴舞蹈-手足徐动、肌张力障碍等运动障碍。',
        '分类沿革：CDD 于 2004 年被确认为独立疾病实体，此前被视为 Rett 综合征的变异型；'
          + '现归入发育性癫痫性脑病（DEE）。',
        '编码：ICD-10-CM 自 2020-10-01 起为 CDD 单列编码 G40.42（据二次来源，未向编码原件核对）。'
          + '本台不写 ICD-11 编码——未取得 WHO 原件，不猜。'
      ],
      sources: [
        { org: '国家卫生健康委办公厅', doc: '《86 个罕见病病种诊疗指南（2025 年版）》第 11 章 细胞周期蛋白依赖性激酶样 5 缺乏症',
          version: '国卫办医政函〔2025〕252 号（成文 2025-06-17，公布 2025-07-10）',
          original: true, kind: 'pdf',
          url: 'https://www.gov.cn/zhengce/zhengceku/202507/P020250710595668350272.pdf',
          page: 'P60–P62（印刷页；PDF 第 64–66 页）' },
        { org: 'NCBI GeneReviews', doc: 'CDKL5 Deficiency Disorder（NBK602610）', version: '2024-04-11',
          original: true, kind: 'fulltext', url: 'https://www.ncbi.nlm.nih.gov/books/NBK602610/', page: '页码待核' },
        { org: 'Leonard H 等', doc: 'CDKL5 deficiency disorder: clinical features, diagnosis, and management（Lancet Neurol 2022;21(6):563-576）',
          version: '2022-06', original: true, kind: 'fulltext',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9788833/', page: '页码待核' },
        { org: 'PMC 综述（Benke 等）', doc: 'CDKL5 Deficiency Disorder: Pathophysiology, Clinical Manifestations, and Lessons Learned',
          version: '2024', original: false, secondaryUrl: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11426386/',
          note: '未取得原件，据二次来源（文中记载 2020 年 CDD 获得 ICD-10 编码 G40.42）' }
      ]
    },

    /* ---------- ② 医学资料规范和指南情况 ---------- */
    {
      id: 'evidence',
      title: '医学资料规范和指南情况',
      intro:
        '本台里出现的「该记什么、复诊按什么结构讲」，都应能追到下面某一份文件。'
        + '未取得原件的在表里如实标出，不假装看过；只给检索入口的，也不写成「已取得」。',
      table: {
        head: ['机构 / 出处', '文件', '版本 / 年份', '原件', '本台的用途'],
        rows: [
          ['国家卫生健康委办公厅',
            '《软骨发育不全等 86 个罕见病病种诊疗指南（2025 年版）》第 11 章「细胞周期蛋白依赖性激酶样 5 缺乏症」',
            '国卫办医政函〔2025〕252 号；成文 2025-06-17、公布 2025-07-10；目录载起始页 60',
            { text: '原件已取得 · 打开官方 PDF ↗', kind: 'pdf',
              url: 'https://www.gov.cn/zhengce/zhengceku/202507/P020250710595668350272.pdf' },
            '病种定义、病程与共病事实的国内最高口径；本台「分轨记录」的结构依据'],
          ['国家卫生健康委等 6 部门',
            '《第二批罕见病目录》·「CDKL5 缺乏症 / CDKL5-deficiency disorder」序号 11',
            '国卫医政发〔2023〕26 号；2023-09-18',
            { text: '官方入口页（需自行在浏览器打开）', kind: 'hub',
              note: '卫健委官网通知页对脚本返回 412（反爬），原件由读者自行打开',
              url: 'https://www.nhc.gov.cn/yzygj/c100068/202309/f82fb440d84e4414b3609df76bc6001d.shtml' },
            '病种身份：是否在国家罕见病目录内、序号是多少'],
          ['中国抗癫痫协会创新与转化专业委员会、中华医学会儿科学分会罕见病学组 / 神经学组',
            '《类细胞周期蛋白依赖性蛋白激酶 5 缺乏症诊断与治疗的中国专家共识》（癫痫杂志 2024;10(6):467-477）',
            '2024（卷期页码据二次来源）',
            { text: '未取得原件，据二次来源 ↗', original: false,
              secondaryUrl: 'https://english.wcjm.org/article/10.7507/2096-0247.202408008',
              note: '期刊站点对脚本返回 403；本台只记其存在，不引用其推荐意见' },
            '只登记「国内另有专家共识」这一事实'],
          ['Amin S 等（国际共识组）',
            'International Consensus Recommendations for the Assessment and Management of Individuals With CDKL5 Deficiency Disorder（Front Neurol 2022;13:874695）',
            '2022-06-20',
            { text: '原件已取得 · 打开全文 ↗', kind: 'fulltext',
              url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9251467/' },
            '支撑「评估要按多系统展开」这一结构'],
          ['NCBI GeneReviews（Benke TA 等）',
            'CDKL5 Deficiency Disorder（NBK602610）',
            '2024-04-11',
            { text: '原件已取得 · 打开全文 ↗', kind: 'fulltext',
              url: 'https://www.ncbi.nlm.nih.gov/books/NBK602610/' },
            '自然史、运动障碍与刻板动作背景'],
          ['Leonard H 等',
            'CDKL5 deficiency disorder: clinical features, diagnosis, and management（Lancet Neurol 2022;21(6):563-576）',
            '2022-06',
            { text: '原件已取得 · 打开全文 ↗', kind: 'fulltext',
              url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9788833/' },
            '临床特征与分类沿革背景'],
          ['美国 FDA（Marinus 公告转述）',
            'ZTALMY（ganaxolone / 加那索龙）口服混悬液首次获批，适应症 2 岁及以上 CDD 相关癫痫发作',
            '2022-03-18',
            { text: '未取得原件，据二次来源 ↗', original: false,
              secondaryUrl: 'https://www.drugs.com/history/ztalmy.html',
              note: 'FDA 批件页未存档；依据批准史页与厂商公告转述，日期两处一致' },
            '仅用于「发展趋势」段的已发生事实，不进手段清单'],
          ['国家医疗保障局',
            '《2025 年国家医保药品目录调整申报材料》（申报编号 YPSW202500423，含该药在中国的批准信息）',
            '2025',
            { text: '原件已取得 · 打开申报材料 PDF ↗', kind: 'pdf',
              url: 'https://www.nhsa.gov.cn/attach/Ypsn2025/YPSW202500423/YPSW202500423.pdf' },
            '中国批准信息的可点原件；是申报材料，不是批件本体'],
          ['ClinicalTrials.gov（美国 NLM）',
            '条件检索 cond=CDKL5 的检索入口与自采快照（总数 103 条；阶段分布见发展趋势段）',
            '检索执行日 2026-11-25',
            { text: '检索入口 · 自采快照（2026-11-25）↗', kind: 'registry',
              url: 'https://clinicaltrials.gov/search?cond=CDKL5',
              note: '自采快照；第三方数据库原件未存档' },
            '仅用于发展趋势段的数量与阶段分布']
        ]
      },
      points: [
        '指南给的是「通常怎么做」，不是「你该怎么做」；本台引用时一律带机构、文件名与版本/年份。',
        '同一份文件换版本条目会变，所以引用都标版本；标不出原件的，就写「未取得原件，据二次来源」。',
        '本台不做「哪份指南更好」的比较——只说明它在本文里被用来支撑哪一句。'
      ],
      sources: [
        { org: '国家卫生健康委办公厅', doc: '《86 个罕见病病种诊疗指南（2025 年版）》第 11 章',
          version: '国卫办医政函〔2025〕252 号', original: true, kind: 'pdf',
          url: 'https://www.gov.cn/zhengce/zhengceku/202507/P020250710595668350272.pdf',
          page: 'P60–P62（印刷页）' },
        { org: '国家卫生健康委等 6 部门', doc: '《第二批罕见病目录》（CDKL5 缺乏症·序号 11）',
          version: '国卫医政发〔2023〕26 号', entry: true, kind: 'hub',
          url: 'https://www.nhc.gov.cn/yzygj/c100068/202309/f82fb440d84e4414b3609df76bc6001d.shtml',
          note: '官网通知页需自行在浏览器打开（对脚本返回 412）；本台未取得该页存档' },
        { org: 'Amin S 等（国际共识组）', doc: 'International Consensus Recommendations …（Front Neurol 2022;13:874695）',
          version: '2022-06-20', original: true, kind: 'fulltext',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9251467/', page: '页码待核' },
        { org: 'NCBI GeneReviews', doc: 'CDKL5 Deficiency Disorder（NBK602610）', version: '2024-04-11',
          original: true, kind: 'fulltext', url: 'https://www.ncbi.nlm.nih.gov/books/NBK602610/', page: '页码待核' },
        { org: 'Leonard H 等', doc: 'CDKL5 deficiency disorder: clinical features, diagnosis, and management',
          version: '2022-06', original: true, kind: 'fulltext',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9788833/', page: '页码待核' },
        { org: '中国抗癫痫协会创新与转化专业委员会 等', doc: '类细胞周期蛋白依赖性蛋白激酶 5 缺乏症诊断与治疗的中国专家共识',
          version: '2024（癫痫杂志 2024;10(6):467-477）', original: false,
          secondaryUrl: 'https://english.wcjm.org/article/10.7507/2096-0247.202408008',
          note: '未取得原件，据二次来源' },
        { org: '国家医疗保障局', doc: '《2025 年国家医保药品目录调整申报材料》（YPSW202500423）', version: '2025',
          original: true, kind: 'pdf',
          url: 'https://www.nhsa.gov.cn/attach/Ypsn2025/YPSW202500423/YPSW202500423.pdf', page: '页码待核' }
      ]
    },

    /* ---------- ③ 目前治疗全景概要 ---------- */
    {
      id: 'landscape',
      title: '目前治疗全景概要',
      arrangement: '按受累器官与病情轻重排列',
      intro:
        '下面按「受累器官」分组，只列指南与共识里出现过的手段类别。这是「世上大致有哪些办法」的地图，'
        + '不是给谁排的先后顺序，也不含具体药名、剂量、疗程、疗效排序与手术指征——那些属于处方与医生判断。'
        + 'CDD 没有肿瘤那样的病期与治疗线序，因此本段不按病期排列。',
      groups: [
        { label: '癫痫发作（指南列在最前的一类）',
          points: [
            '抗癫痫发作药物类别：指南按发作类型选择药物类别；选择与调整由神经内科医生做，本台不列药名与剂量。',
            '癫痫性痉挛的药物类别：指南把激素类与其他抗发作药物类别列为可选路径之一。',
            '药物难治性癫痫的非药物路径类别：饮食类干预（生酮饮食类）与神经调控类（迷走神经刺激类）被指南列为路径。',
            '已有监管机构批准的、针对 CDD 相关癫痫发作的药物作为一个类别存在；名称与批件见「发展趋势」段，本段不做排序。'
          ] },
        { label: '发育与康复',
          points: [
            '物理治疗、作业治疗、言语治疗的类别：用于维持关节活动度、姿势与转移、进食与沟通能力；频率由治疗师与家庭商定。',
            '辅具与体位管理的类别：坐姿/站立支撑、矫形器与护具等。',
            '辅助沟通（AAC）的类别：眼控/眼动、低技术选择板、开关类设备等；指南把「尽早建立沟通方式」列为方向。'
          ] },
        { label: '视觉',
          points: [
            '视觉评估与视觉发展支持的类别：由眼科与视觉发展支持人员（如视障教育教师）参与。',
            '屈光矫正与眼位问题（斜视）的眼科评估类别：属于眼科判断范围。',
            '为什么视觉单列一类：指南在发育段明确写「皮质性视觉受损，常缺乏眼神交流、追视不佳」，'
              + '所以视觉不并入「发育」这一笼统说法。'
          ] },
        { label: '运动与肌张力',
          points: [
            '针对肌张力与运动障碍的药物类别与注射类手段类别：是否使用、用哪一种由专科医生判断。',
            '关节活动度维持与挛缩预防的康复类别。'
          ] },
        { label: '睡眠与呼吸',
          points: [
            '睡眠问题的评估与睡眠卫生类别；必要时转睡眠专科。',
            '睡眠中呼吸问题的呼吸专科评估类别（与「睡眠中的事件」分开记录，见本台 ① 页）。'
          ] },
        { label: '消化道与营养',
          points: [
            '喂养方式调整的类别（经口进食的组合、管饲通路的存在）。',
            '便秘与反流的对症药物类别；营养支持类别。'
          ] },
        { label: '遗传咨询（独立服务类别）',
          points: [
            '遗传咨询与再生育前基因检查路径类别：指南写明 CDD 多为新发突变，也可遗传自生殖细胞嵌合突变的父母；'
              + '父母未检出时仍无法完全排除下一代发病可能，指南提到产前诊断路径。',
            '本段只陈述「存在这条路径」，不构成对任何家庭的具体意见。'
          ] },
        { label: '长程综合管理',
          points: [
            '多学科随访与照护者教育/心理支持的类别：指南强调需要综合长程管理，并为照护者提供专业、康复与心理方面的培训。'
          ] }
      ],
      /* 固定出口：36 号 §2.2 登记的非肿瘤病种那一句（原话照抄，不改写）。
         L13 只扫 intro / points / groups，因此同一句并入 points，保证判据可见的字段里既有
         「排序口径」也有「患者安全出口」，而不是只活在渲染层。 */
      exit: '以上是文献与指南里列出的手段类别，按受累器官与病情轻重排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。',
      points: [
        '以上手段类别按受累器官与病情轻重排列（来源：2025 版指南第 11 章、2022 国际共识）；不代表任何一项适合你，选哪一个，这一句需要问你的医生。'
      ],
      sources: [
        { org: '国家卫生健康委办公厅', doc: '《86 个罕见病病种诊疗指南（2025 年版）》第 11 章·治疗与遗传咨询',
          version: '2025', original: true, kind: 'pdf',
          url: 'https://www.gov.cn/zhengce/zhengceku/202507/P020250710595668350272.pdf',
          page: 'P61–P62（印刷页）' },
        { org: 'Amin S 等（国际共识组）', doc: 'International Consensus Recommendations …',
          version: '2022-06-20', original: true, kind: 'fulltext',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9251467/', page: '页码待核' }
      ]
    },

    /* ---------- ④ 发展趋势（只写已发生的事实） ---------- */
    {
      id: 'trend',
      title: '发展趋势',
      intro:
        '这一段只登记「已经发生的事」：目录与指南的发布、监管批件、登记规模与阶段分布、分类体系更新，'
        + '每条带日期或版本号。不写预测、不写推荐、不评价好坏。',
      points: [
        '2023-09-18：国家卫生健康委等 6 部门公布《第二批罕见病目录》（国卫医政发〔2023〕26 号），'
          + 'CDKL5 缺乏症列序号 11。',
        '2025-07-10（成文 2025-06-17）：国家卫生健康委办公厅印发《软骨发育不全等 86 个罕见病病种诊疗指南'
          + '（2025 年版）》（国卫办医政函〔2025〕252 号），覆盖第二批目录 86 个病种；'
          + 'CDKL5 缺乏症为第 11 章，目录载起始页 60。',
        '2025 版指南的结构：对每个病种从病因和流行病学、临床表现、诊断和鉴别诊断、治疗、诊疗流程等方面组织；'
          + '第 11 章内含「诊疗流程（图 11-1）」与 5 条参考文献。',
        '2022-03-18：美国 FDA 首次批准 ganaxolone（加那索龙）口服混悬液，适应症为 2 岁及以上患者'
          + 'CDKL5 缺乏症相关癫痫发作。',
        '2024-07：中国批准同一成分的口服混悬液用于 ≥2 岁患者 CDD 相关癫痫发作；'
          + '批准文号国药准字 HJ20240071，中国大陆首次上市时间 2024-07（据国家医保局公示的申报材料，批件本体未核对）。',
        '2024：中国专家共识发表（癫痫杂志 2024;10(6):467-477）。',
        '截至 2026-11-25：ClinicalTrials.gov 以 cond=CDKL5 检索到登记 103 条；带阶段标注的 65 条中，'
          + '早期 I 期 1 条、I 期 13 条、II 期 19 条、III 期 27 条、IV 期 5 条，其余 38 条未标注阶段。'
          + '（自采快照，检索式与检索日一并记录）',
        '2020-10-01 起：CDD 获得 ICD-10-CM 单列编码 G40.42（据二次来源）。'
      ],
      sources: [
        { org: '国家卫生健康委办公厅', doc: '《86 个罕见病病种诊疗指南（2025 年版）》第 11 章',
          version: '2025-07-10', original: true, kind: 'pdf',
          url: 'https://www.gov.cn/zhengce/zhengceku/202507/P020250710595668350272.pdf', page: 'P60–P62（印刷页）' },
        { org: '国家卫生健康委等 6 部门', doc: '《第二批罕见病目录》（序号 11）', version: '国卫医政发〔2023〕26 号',
          entry: true, kind: 'hub',
          url: 'https://www.nhc.gov.cn/yzygj/c100068/202309/f82fb440d84e4414b3609df76bc6001d.shtml',
          note: '官网通知页需自行在浏览器打开；本台未取得该页存档' },
        { org: '国家医疗保障局', doc: '《2025 年国家医保药品目录调整申报材料》（YPSW202500423）', version: '2025',
          original: true, kind: 'pdf',
          url: 'https://www.nhsa.gov.cn/attach/Ypsn2025/YPSW202500423/YPSW202500423.pdf', page: '页码待核' },
        { org: 'ClinicalTrials.gov（NLM）', doc: '条件检索 cond=CDKL5 的自采快照（103 条）', version: '2026-11-25',
          original: true, kind: 'registry', url: 'https://clinicaltrials.gov/search?cond=CDKL5',
          page: '不适用（数据库条目）', note: '自采快照；第三方数据库原件未存档' },
        { org: '美国 FDA（Marinus 公告转述）', doc: 'ZTALMY（ganaxolone）首次获批', version: '2022-03-18',
          original: false, secondaryUrl: 'https://www.drugs.com/history/ztalmy.html',
          note: '未取得原件，据二次来源' },
        { org: '中国抗癫痫协会创新与转化专业委员会 等', doc: '类细胞周期蛋白依赖性蛋白激酶 5 缺乏症诊断与治疗的中国专家共识',
          version: '2024', original: false,
          secondaryUrl: 'https://english.wcjm.org/article/10.7507/2096-0247.202408008',
          note: '未取得原件，据二次来源' },
        { org: 'PMC 综述（Benke 等）', doc: 'CDKL5 Deficiency Disorder: Pathophysiology, Clinical Manifestations, and Lessons Learned',
          version: '2024', original: false, secondaryUrl: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11426386/',
          note: '未取得原件，据二次来源（ICD-10-CM G40.42）' }
      ]
    }
  ]
};
