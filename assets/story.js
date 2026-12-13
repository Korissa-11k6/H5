/* 替她，再选一次 —— 三条真实的校园副业
 * 三条线 = 三个人：直播中控（被骗）/ 学院助管（对照）/ 宿舍约妆（踩坑）
 * 对话、金额、原话均来自 2026.11 采访整理稿，人物为化名。
 */

/* ── 三条线 ────────────────────────────── */
var LINES = {
  /* 直播中控 —— 被骗（侯同学） */
  live: {
    key: 'live',
    hero: { name: '沈禾', grade: '大三 · 新闻学', avatar: '沈', color: '#c96a5a' },
    card: {
      tag: '同学创业 · 直播中控',
      desc: '“30 元一小时，时间任意。”',
      money: '承诺 ¥30/时',
      quote: '“我不太愿意以最坏的恶意，去揣测别人。”',
      risk: '被坑',
      hint: '信任的代价'
    },
    start: 'live1',
    realSteps: ['接了这单', '忍下了搬货', '只要 40 元违约金', '坚持只要 40'],
    bill: function (s) {
      return [
        { k: '承诺时薪', v: '¥30', tone: '' },
        { k: '实际在做', v: '打包 · 搬货', tone: 'bad' },
        { k: '你要的', v: '¥40（违约金）', tone: 'good' },
        { k: '净时薪', v: '从没兑现', tone: 'bad' }
      ];
    },
    compare: '问卷里，31.6% 的人遇到过要求先交押金、保证金或培训费；只有 19.7% 的人签过正式书面合同。承诺的 ¥30/时，从没兑现。',
    nodes: {
      live1: {
        chapter: '01 · 接单', step: 1, time: '22:10',
        title: '华侨群里的一条招聘', sub: '群消息',
        messages: [
          { kind: 'stamp', text: '22:10' },
          { kind: 'in', name: '阿健（同学）', avatar: '健', color: '#5f7d8c', text: '有没有同学国庆留校？我这边创业缺人，30 一小时，时间任意。' },
          { kind: 'in', name: '阿健（同学）', avatar: '健', color: '#5f7d8c', text: '岗位是直播中控，就在员村，很近。' },
          { kind: 'note', text: '发消息的是暨大华侨群里一个同学。你国庆没回家，想赚点钱。' }
        ],
        prompt: '同龄人创业，你有点心动。',
        choices: [
          {
            label: '私聊他，接了', note: '30 元/时，不低', step: '接了这单', real: true,
            say: '可以，我接。', effects: { promise: 30 },
            reveal: { text: '她当时选了接。', quote: '“一是同学，同龄人开始创业，我觉得挺优秀；二是国庆没回家，想赚点钱。”', result: '信任滤镜，从这里开始。' },
            next: 'live2'
          },
          {
            label: '先问清楚岗位再定', note: '中控具体做什么？', step: '多问了一句',
            say: '中控具体是做什么的？',
            effects: {},
            reveal: { text: '她没多问，直接接了。', quote: '“我不太愿意以最坏的恶意，去揣测别人。”', result: '你的谨慎，帮她省去了后面的委屈。' },
            next: 'live2'
          },
          {
            label: '不接了，国庆歇着', note: '钱不多，事不少', step: '没接',
            say: '算了，不去了。',
            effects: {},
            ending: 'live_skip'
          }
        ]
      },

      live2: {
        chapter: '02 · 第一天', step: 2, time: '08:30',
        title: '员村，打包现场', sub: '',
        messages: [
          { kind: 'stamp', text: '08:30' },
          { kind: 'note', text: '早上 8 点多，你从暨大出发到员村，一直干到晚上 9 点。' },
          { kind: 'in', name: '货管（合伙人）', avatar: '货', color: '#8a6f9b', text: '今天先跟着搬货打包，熟悉一下。' },
          { kind: 'note', text: '招聘写的是“直播中控”，你被分到了打包岗。几个女生搬了一上午。' }
        ],
        prompt: '说好的中控，变成了搬货。',
        choices: [
          {
            label: '忍一忍，先干着', note: '钱还没到手', step: '忍下了搬货', real: true,
            say: '行，先干着。',
            effects: { risk: 1, hours: 8 },
            reveal: { text: '她当时忍了。', quote: '“我们报的是中控岗，被分到了打包岗。”', result: '货不对板，从第一天就开始了。' },
            settle: { title: '第一天的账', rows: [{ k: '承诺岗位', v: '直播中控' }, { k: '实际岗位', v: '打包搬货' }, { k: '时薪', v: '¥30（承诺）' }], note: '你还没拿到一分钱。' },
            next: 'live3'
          },
          {
            label: '当场提出来', note: '这不是我报的岗', step: '当场质问',
            say: '这不是我报的岗位。',
            effects: { risk: 0 },
            reveal: { text: '她没当场说。', quote: '“我们报的是中控岗，被分到了打包岗。”', result: '她把这口气咽到了最后。' },
            settle: { title: '第一天的账', rows: [{ k: '承诺岗位', v: '直播中控' }, { k: '实际岗位', v: '打包搬货' }, { k: '时薪', v: '¥30（承诺）' }], note: '你提出来了，对方装没听见。' },
            next: 'live3'
          },
          {
            label: '直接走人', note: '这单不干净', step: '走了',
            say: '我不干了。',
            effects: {},
            ending: 'live_skip'
          }
        ]
      },

      live3: {
        chapter: '03 · 排班', step: 3, time: '04:00',
        title: '凌晨四点的消息', sub: '',
        messages: [
          { kind: 'stamp', text: '04:00' },
          { kind: 'in', name: '阿健（同学）', avatar: '健', color: '#5f7d8c', text: '今天不用来了。' },
          { kind: 'note', text: '原本约好做四五天，两次临时取消，这一次是凌晨四点发的。你第二天出门前才看到。' }
        ],
        prompt: '你莫名其妙被“裁员”了。',
        choices: [
          {
            label: '忍了，再等等', note: '也许明天就有活', step: '忍了',
            say: '好吧，那明天呢？',
            effects: { risk: 2, study: 1 },
            reveal: { text: '她没忍，她去要了违约金。', quote: '“我只要求赔 40 块钱违约金，两天一天 20 块，要求其实已经很低。”', result: '你以为的体面，换不来一分钱。' },
            next: 'live4'
          },
          {
            label: '要违约金，一天 20', note: '只要 40 块', step: '只要 40 元违约金', real: true,
            say: '那两天各赔我 20 块违约金。',
            effects: { income: 40, risk: 2, study: 1 },
            reveal: { text: '她当时只要了 40 块。', quote: '“我只要求赔 40 块钱违约金……要求其实已经很低。”', result: '八点出门、干到九点、只吃个三明治——她连餐补都没要。' },
            settle: { title: '你的诉求', rows: [{ k: '违约金', v: '¥40（两天）' }, { k: '餐补', v: '没要' }, { k: '时薪', v: '¥30（从未兑现）' }], note: '你要得已经够低了。' },
            next: 'live4'
          },
          {
            label: '算了，不干了', note: '及时止损', step: '退出',
            say: '那我不做了。',
            effects: {},
            ending: 'live_quit'
          }
        ]
      },

      live4: {
        chapter: '04 · 收场', step: 4, time: '09:12',
        title: '群里的辱骂', sub: '',
        messages: [
          { kind: 'stamp', text: '09:12' },
          { kind: 'in', name: '货管（合伙人）', avatar: '货', color: '#8a6f9b', text: '一毛钱都不给你们。' },
          { kind: 'in', name: '货管（合伙人）', avatar: '货', color: '#8a6f9b', text: '天天摸鱼，一群猪。' },
          { kind: 'note', text: '对方开始骂人。你只想要 40 块，没要餐补，没要全勤。' }
        ],
        prompt: '你要怎么收场？',
        choices: [
          {
            label: '坚持只要 40，要到就走', note: '不再纠缠', step: '坚持只要 40', real: true,
            say: '把 40 块违约金给我，我就走。',
            effects: { income: 40 },
            reveal: { text: '她也是这样收场的。', quote: '“有些同学被拖了，我因为只干了几天，没被拖。”', result: '40 块，是这个信任最后的价格。' },
            ending: 'live_scammed'
          },
          {
            label: '把全过程讲清楚，争全款', note: '不蒸馒头争口气', step: '争全款',
            say: '你们违约在先，工资一分别少。',
            effects: { income: 40, risk: 2 },
            reveal: { text: '她没争全款，只要了 40。', quote: '“金额比较小，花大力气维权，抵不上付出的时间精力。”', result: '你硬刚到底，但现实里，多半要不回来。' },
            ending: 'live_fight'
          },
          {
            label: '不要了，拉黑', note: '及时止损', step: '算了',
            say: '算了，我不要了。',
            effects: { income: 0 },
            reveal: { text: '她没有算了。', quote: '“我不太愿意以最坏的恶意去揣测别人。”', result: '你的体面，换来了对方的得意。' },
            ending: 'live_quiet'
          }
        ]
      }
    }
  },

  /* 学院助管 —— 对照组（花小姐） */
  desk: {
    key: 'desk',
    hero: { name: '何蔓', grade: '大三 · 会计', avatar: '蔓', color: '#5f8f7d' },
    card: {
      tag: '学院办公室 · 助管',
      desc: '“时薪 19.5，排班自由。”',
      money: '¥19.5/时 · 月 400–600',
      quote: '“最大的优势，是稳定。”',
      risk: '对照组',
      hint: '稳定的价格'
    },
    start: 'desk1',
    realSteps: ['投了简历', '认真面试', '只排空余时间', '继续做下去'],
    bill: function (s) {
      return [
        { k: '时薪', v: '¥19.5', tone: '' },
        { k: '一个月', v: '¥400–600', tone: '' },
        { k: '踩坑', v: '基本没有', tone: 'good' },
        { k: '净时薪', v: '¥19.5', tone: '' }
      ];
    },
    compare: '校内勤工助学是第二常见的副业（问卷里占 25%）。¥19.5/时，比北京小时最低工资 ¥26.4 还低。',
    nodes: {
      desk1: {
        chapter: '01 · 报名', step: 1, time: '09:10',
        title: '班群的通知', sub: '群消息',
        messages: [
          { kind: 'stamp', text: '09:10' },
          { kind: 'in', name: '班委', avatar: '委', color: '#5f8f7d', text: '学院办公室招助管，时薪 19.5，有意私我。' },
          { kind: 'note', text: '你课表有空余，想试试。' }
        ],
        prompt: '要不要投简历？',
        choices: [
          {
            label: '投，认真准备简历', note: '试试又不亏', step: '投了简历', real: true,
            say: '我报名。',
            effects: {},
            reveal: { text: '她投了。', quote: '“看到班委转发通知，课余时间刚好有空，就想试试。”', result: '第一步，不复杂。' },
            next: 'desk2'
          },
          {
            label: '先问问做过的学长姐', note: '探探底', step: '先打听',
            say: '这个岗怎么样？',
            effects: {},
            reveal: { text: '她没问，直接投了。', quote: '“看到通知，课余时间刚好有空。”', result: '你多问了一句，不耽误。' },
            next: 'desk2'
          },
          {
            label: '算了，钱太少', note: '19.5 太低', step: '放弃',
            say: '不去了。',
            effects: {},
            ending: 'desk_skip'
          }
        ]
      },

      desk2: {
        chapter: '02 · 面试', step: 2, time: '14:00',
        title: '12 个人，留 3 个', sub: '',
        messages: [
          { kind: 'stamp', text: '14:00' },
          { kind: 'in', name: '辅导员', avatar: '导', color: '#7a6f9b', text: '今天两个老师面，一共 12 到 15 个人，最后只留 3 个。' },
          { kind: 'note', text: '竞争比想象大。' }
        ],
        prompt: '面试怎么打？',
        choices: [
          {
            label: '认真准备，实话实说', note: '把课表和态度讲清楚', step: '认真面试', real: true,
            say: '我课表空余，时间好协调。',
            effects: {},
            reveal: { text: '她通过了，留了下来。', quote: '“最后在我们年级本科生里，只留了三个人。”', result: '稳，是从这一步挣来的。' },
            next: 'desk3'
          },
          {
            label: '随便聊聊', note: '一个助管而已', step: '随便面',
            say: '我觉得我可以。',
            effects: { risk: 1 },
            reveal: { text: '她准备得认真，过了。', quote: '“两个辅导员来面我们，只留三个人。”', result: '你的随意，可能让你掉出去。' },
            next: 'desk3'
          },
          {
            label: '太卷，弃了', note: '不值当', step: '弃面',
            say: '我不面了。',
            effects: {},
            ending: 'desk_skip'
          }
        ]
      },

      desk3: {
        chapter: '03 · 排班', step: 3, time: '16:20',
        title: '排班表', sub: '群公告',
        messages: [
          { kind: 'stamp', text: '16:20' },
          { kind: 'in', name: '办公室老师', avatar: '师', color: '#5f8f7d', text: '排班表自愿填，至少两个半天。' },
          { kind: 'note', text: '你可以填没课的时间。' }
        ],
        prompt: '排多少？',
        choices: [
          {
            label: '只排空余时间，保住学业', note: '课表优先', step: '只排空余时间', real: true,
            say: '我排没课的半天。',
            effects: {},
            reveal: { text: '她按课表填。', quote: '“排班表是自愿填写的，可以填自己空余的时间。”', result: '钱少，但什么都没耽误。' },
            settle: { title: '这份工作的账', rows: [{ k: '时薪', v: '¥19.5' }, { k: '一个月', v: '¥400–600' }, { k: '稳定性', v: '排班制' }], note: '时薪是学校统一定的。' },
            next: 'desk4'
          },
          {
            label: '多排几个半天，多赚点', note: '能排就排', step: '多排班',
            say: '有空我都能来。',
            effects: { income: 200, study: 1, hours: 6 },
            reveal: { text: '她没多排。', quote: '“最多两个半天以上，按那个时间去坐班。”', result: '你的时间，开始和钱兑换。' },
            settle: { title: '这份工作的账', rows: [{ k: '时薪', v: '¥19.5' }, { k: '多排的代价', v: '课表外的时间' }, { k: '稳定性', v: '排班制' }], note: '时薪是学校统一定的。' },
            next: 'desk4'
          },
          {
            label: '先排一个半天看看', note: '谨慎起步', step: '少排',
            say: '我先排一个半天。',
            effects: {},
            reveal: { text: '她填了两个半天以上。', quote: '“至少两个半天及以上。”', result: '你排少了，可能不够门槛。' },
            next: 'desk4'
          }
        ]
      },

      desk4: {
        chapter: '04 · 去留', step: 4, time: '20:00',
        title: '一个月后', sub: '',
        messages: [
          { kind: 'stamp', text: '20:00' },
          { kind: 'note', text: '一个月下来，到手 400 到 600。时薪 19.5，比你想象的少。' },
          { kind: 'note', text: '但它很稳：排班制、在学校里、能认识老师。' }
        ],
        prompt: '还继续吗？',
        choices: [
          {
            label: '继续，稳定还能认识老师', note: '成就感大于消耗', step: '继续做下去', real: true,
            say: '继续吧。',
            effects: {},
            reveal: { text: '她会继续。', quote: '“如果重新选一次，我还是会选它。”', result: '稳，也是一种选择。' },
            ending: 'desk_steady'
          },
          {
            label: '找点更赚钱的', note: '19.5 太少了', step: '换赛道',
            say: '我去找别的。',
            effects: { study: 1 },
            reveal: { text: '她留下了。', quote: '“薪资上不如其他副业，但稳定。”', result: '你要钱，她要稳，各取所需。' },
            ending: 'desk_quit'
          },
          {
            label: '一边助管，一边接别的', note: '两手都要', step: '兼顾',
            say: '我两头都做。',
            effects: { income: 300, study: 2, hours: 10 },
            reveal: { text: '她只做这一份。', quote: '“排班自愿，对课余没太大影响。”', result: '你的时间表，开始满起来。' },
            ending: 'desk_both'
          }
        ]
      }
    }
  },

  /* 宿舍约妆 —— 踩坑（豆芽） */
  makeup: {
    key: 'makeup',
    hero: { name: '陈嘉', grade: '大三 · 会计', avatar: '嘉', color: '#b0789a' },
    card: {
      tag: '宿舍约妆 · 上门服务',
      desc: '“一单 1–2 小时，月入 1200。”',
      money: '¥1200/月',
      quote: '“千万不要考验人性。”',
      risk: '踩坑',
      hint: '时间的价格'
    },
    start: 'makeup1',
    realSteps: ['中等定价', '收 20 元定金', '定金不退，说清规则', '给实习让路'],
    bill: function (s) {
      return [
        { k: '一个月', v: '¥1200', tone: '' },
        { k: '单笔定金', v: '¥20', tone: '' },
        { k: '时薪', v: '被跑单摊薄', tone: 'bad' },
        { k: '代价', v: '翘水课 · 周末没了', tone: 'bad' }
      ];
    },
    compare: '问卷里，44.7% 的人实际时薪不到 30 元。被放鸽子、被白等的时间，没人付。',
    nodes: {
      makeup1: {
        chapter: '01 · 定价', step: 1, time: '20:05',
        title: '小红书的私信', sub: '',
        messages: [
          { kind: 'stamp', text: '20:05' },
          { kind: 'in', name: '客妹', avatar: '客', color: '#8a6f9b', text: '约妆多少钱呀？' },
          { kind: 'note', text: '你从大一国庆后开始接单，靠小红书和熟客推荐。' }
        ],
        prompt: '怎么定价？',
        choices: [
          {
            label: '中等定价，留涨价空间', note: '不过低也不过高', step: '中等定价', real: true,
            say: '中等价，先看看你想要的妆。',
            effects: {},
            reveal: { text: '她定中等。', quote: '“定价一开始不要过低或过高，要考虑后期涨价空间。”', result: '手艺值多少钱，自己先想清楚。' },
            next: 'makeup2'
          },
          {
            label: '低价引流，先冲量', note: '先有人再说', step: '低价冲量',
            say: '给你打折。',
            effects: { risk: 1 },
            reveal: { text: '她没走低价。', quote: '“定价不要过低，要考虑后期涨价的余地。”', result: '低价吸引来的，往往是最挑剔的。' },
            next: 'makeup2'
          },
          {
            label: '先免费练手', note: '攒作品', step: '免费练手',
            say: '先免费帮你化一次。',
            effects: { hours: 2 },
            reveal: { text: '她大一已经在同学身上练过了。', quote: '“先多找身边的朋友尝试练手。”', result: '免费练手没错，但别一直免费。' },
            next: 'makeup2'
          }
        ]
      },

      makeup2: {
        chapter: '02 · 定金', step: 2, time: '21:00',
        title: '要不要定金', sub: '',
        messages: [
          { kind: 'stamp', text: '21:00' },
          { kind: 'in', name: '客妹', avatar: '客', color: '#8a6f9b', text: '我能不能先不给定金？到时候直接付。' },
          { kind: 'note', text: '你之前被放过鸽子，最久一次等了一个半小时。' }
        ],
        prompt: '收不收定金？',
        choices: [
          {
            label: '收 20，客人原因不退', note: '不考验人性', step: '收 20 元定金', real: true,
            say: '定金 20，当天不来不退。',
            effects: { income: 20 },
            reveal: { text: '她收 20。', quote: '“千万不要考验人性，该收的定金必须要收，尾款必须当面结清。”', result: '20 块，是她和“被放鸽子”之间唯一的保险。' },
            settle: { title: '这一单的账', rows: [{ k: '定金', v: '¥20' }, { k: '一单耗时', v: '1–2 小时' }, { k: '尾款', v: '当面结清' }], note: '定价 x，20 块是押着的时间。' },
            next: 'makeup3'
          },
          {
            label: '不收，信任她', note: '都是同学', step: '不收定金',
            say: '算了，不用定金。',
            effects: { risk: 1 },
            reveal: { text: '她收 20。', quote: '“该收的定金必须要收。”', result: '你的“信任”，后面会变成“等待”。' },
            settle: { title: '这一单的账', rows: [{ k: '定金', v: '¥0' }, { k: '一单耗时', v: '1–2 小时' }, { k: '风险', v: '跑单无补偿' }], note: '没定金，白跑就是白跑。' },
            next: 'makeup3'
          },
          {
            label: '收全款', note: '先把钱锁死', step: '收全款',
            say: '先付全款，我才上门。',
            effects: { income: 80 },
            reveal: { text: '她只收 20。', quote: '“约妆前收 20 元定金，可退也可抵费用。”', result: '全款最安全，但会吓跑客人。' },
            next: 'makeup3'
          }
        ]
      },

      makeup3: {
        chapter: '03 · 放鸽子', step: 3, time: '14:00',
        title: '说好两点，人没来', sub: '',
        messages: [
          { kind: 'stamp', text: '14:00' },
          { kind: 'note', text: '约好的时间，你化好妆位、备好工具，对方说不来了。这已经是第不知道多少次。' },
          { kind: 'note', text: '还有经常迟到——最久一次，你等了一个半小时。' }
        ],
        prompt: '怎么办？',
        choices: [
          {
            label: '定金不退，明说规则', note: '下次还这样', step: '定金不退，说清规则', real: true,
            say: '定金不退，这是规矩。',
            effects: { income: 20 },
            reveal: { text: '她这么做。', quote: '“如果是客人自身的原因，定金一般是不退的。”', result: '规则讲在前头，后面才不扯皮。' },
            next: 'makeup4'
          },
          {
            label: '再等等她', note: '也许路上堵', step: '继续等',
            say: '我再等你半小时。',
            effects: { study: 1, hours: 1.5 },
            reveal: { text: '她等过，最久一个半小时。', quote: '“经常有客妹迟到，最久让我等了差不多一个半小时。”', result: '你的时间，正在被免费消耗。' },
            next: 'makeup4'
          },
          {
            label: '挂人避雷', note: '曝光她', step: '公开挂人',
            say: '我去小红书挂你。',
            effects: { risk: 2 },
            reveal: { text: '她没挂人。', quote: '“定金不退”就够了。', result: '挂人解气，但账号也可能被封。' },
            next: 'makeup4'
          }
        ]
      },

      makeup4: {
        chapter: '04 · 去留', step: 4, time: '22:00',
        title: '账号又没了', sub: '',
        messages: [
          { kind: 'stamp', text: '22:00' },
          { kind: 'note', text: '小红书被封了 2 到 3 次号。你翘过水课，周末基本没了。' },
          { kind: 'note', text: '实习季，来了。' }
        ],
        prompt: '接下来怎么走？',
        choices: [
          {
            label: '实习季减量，但不放下', note: '给正事让路', step: '给实习让路', real: true,
            say: '我减量，先把实习弄好。',
            effects: {},
            reveal: { text: '她也是这样。', quote: '“接下来半年要实习和春招，我会把接妆放到后面，减少接单，但不会停下。”', result: '副业是生活，不是全部。' },
            ending: 'makeup_reduce'
          },
          {
            label: '扩大接单', note: '趁还有客人', step: '扩大',
            say: '我多接点。',
            effects: { income: 500, study: 2, hours: 20 },
            reveal: { text: '她拒绝了同学加入。', quote: '“有同学想加入，我拒绝了，担心挤压休息时间。”', result: '扩大，往往意味着牺牲。' },
            ending: 'makeup_grow'
          },
          {
            label: '彻底停掉', note: '太累了', step: '停掉',
            say: '我不做了。',
            effects: {},
            reveal: { text: '她没停。', quote: '“只要我有时间，我都还很乐意。”', result: '彻底放弃，也是一种止损。' },
            ending: 'makeup_stop'
          }
        ]
      }
    }
  }
};

/* ── 结局 ─────────────────────────────── */
var ENDINGS = {
  /* 直播中控 */
  live_skip: {
    no: '01', line: 'live', title: '你没走进这场',
    tag: '避开了坑，也错过了钱',
    body: function (s) {
      return '你拒绝了那单“30 元/时”的直播中控。你没搬货、没在凌晨四点被一条消息叫醒、没被人骂“猪”——但你也错过了那笔钱，而那笔钱，本来就发不下来。沈禾走了进去，最后只要回了 40 块。';
    }
  },
  live_scammed: {
    no: '02', line: 'live', title: '只敢要 40',
    tag: '被骗之后，维权也只敢要个零头',
    body: function (s) {
      return '你选择了只要 40 块违约金。不是不想争，是金额太小、没有合同、对方还是同学，争到底多半也争不回来。沈禾和你一样，把账算得很清：八点出门、九点收工、中午一个三明治，最后为这 40 块耗尽了耐心。';
    }
  },
  live_fight: {
    no: '03', line: 'live', title: '你硬刚到底',
    tag: '姿态比结果更珍贵',
    body: function (s) {
      return '你选择了把全过程摆到台面上，争全款。可现实里，金额小、没合同、对方是同学，多半要不回来。沈禾没有这样做——她只要了 40 块。不是她不想争，是她算过：争到底，并不值得。';
    }
  },
  live_quiet: {
    no: '04', line: 'live', title: '算了',
    tag: '体面，换来了对方的得意',
    body: function (s) {
      return '你选择了“算了”。你保住了体面，也保住了对方继续骗下一个人的底气。沈禾没有算了，她要回了 40 块，然后把这个人的脸记住了。';
    }
  },
  live_quit: {
    no: '05', line: 'live', title: '及时退出',
    tag: '止损，也是一种能力',
    body: function (s) {
      return '你干到一半，选择了退出。钱没拿到，但也没再往里搭时间。沈禾留到了最后，只要回了 40 块。这场从一开始就是奔着坑人去的，你们谁也没赢。';
    }
  },

  /* 助管 */
  desk_skip: {
    no: '06', line: 'desk', title: '你没进来',
    tag: '错过了一份“稳”',
    body: function (s) {
      return '你嫌 19.5 元/时太少，没投那份助管。何蔓投了——她在里面认识了老师、攒了沟通能力，什么都没耽误。稳，是一种你看不上的选择。';
    }
  },
  desk_steady: {
    no: '07', line: 'desk', title: '稳稳当当',
    tag: '钱不多，但什么都没耽误',
    body: function (s) {
      return '你选择了继续做下去。19.5 元/时，一个月 400 到 600，比北京最低工资还低。但何蔓觉得值：排班自由、在学校里、没有坑，成就感大于消耗。';
    }
  },
  desk_quit: {
    no: '08', line: 'desk', title: '你去找更快的钱',
    tag: '稳定，换成了不确定',
    body: function (s) {
      return '你选择离开 19.5 元/时的办公室，去找更赚钱的兼职。也许能赚更多，也许什么也没找到。何蔓留下了。这不是谁对谁错，是你们要的东西不一样。';
    }
  },
  desk_both: {
    no: '09', line: 'desk', title: '两手都要',
    tag: '你的时间表，开始满起来',
    body: function (s) {
      return '你选择一边坐班，一边接别的单。钱变多了，可课表外的时间被撕成碎片。何蔓只做这一份，留了完整的周末。她选“够用就好”，你选“多多益善”。';
    }
  },

  /* 约妆 */
  makeup_reduce: {
    no: '10', line: 'makeup', title: '及时让路',
    tag: '副业是生活，不是全部',
    body: function (s) {
      return '你选择减量，把时间让给实习和春招，但没有彻底放下。陈嘉也这么选：“我会把接妆放到更后面，减少接单，但我不会停下。”手艺还在，随时捡得起来。';
    }
  },
  makeup_grow: {
    no: '11', line: 'makeup', title: '越做越卷',
    tag: '单子多了，时间没了',
    body: function (s) {
      return '你选择扩大接单。钱多了，但翘掉的水课、被占的周末、被封的账号，都追不回来。陈嘉拒绝了想加入的同学——她知道，规模是要拿自己还的。';
    }
  },
  makeup_stop: {
    no: '12', line: 'makeup', title: '彻底停下',
    tag: '止损，也是一种收场',
    body: function (s) {
      return '你选择停掉约妆。跑单、封号、迟到一小时半的客妹，都翻篇了。陈嘉没停，她说只要还有时间，就还乐意化。你放手得干脆，她收得温柔。';
    }
  }
};

/* ── 结尾数据卡 ───────────────────────── */
var DATA = [
  {
    num: '57.1%',
    label: '过去一年做过副业',
    sub: '133 人里，76 人有过经历',
    source: '本组问卷 · 2026.11（n=133）'
  },
  {
    num: '88.2%',
    label: '做副业是为了增加收入',
    sub: '积累经验、提升技能排在其后',
    source: '本组问卷 · 2026.11（n=76）'
  },
  {
    num: '44.7%',
    label: '实际时薪不到 30 元',
    sub: '扣掉沟通、修改、等待的时间后',
    source: '本组问卷 · 2026.11（n=76）'
  },
  {
    num: '31.6%',
    label: '遇到过要求先交押金/保证金',
    sub: '其中有人交钱后没拿到承诺的服务',
    source: '本组问卷 · 2026.11（n=76）'
  },
  {
    num: '19.7%',
    label: '签过正式书面合同',
    sub: '更多人只有口头约定或聊天记录',
    source: '本组问卷 · 2026.11（n=76）'
  },
  {
    num: '26.4 元',
    label: '北京小时最低工资，全国最高',
    sub: '截至 2025 年 7 月 1 日',
    source: '人力资源和社会保障部'
  }
];

var SOURCES = [
  {
    name: '本组问卷：《大学生副业经历调查》（2026 年 11 月，腾讯问卷，n=133，其中 76 人有过副业经历）',
    url: ''
  },
  {
    name: '人社部：全国最低工资标准（截至 2025.7.1）',
    url: 'https://www.henan.gov.cn/2025/07-16/3181303.html'
  }
];

/* ── 数据新闻图表（完整图，见 数据新闻/ 文件夹） ── */
var DATA_NEWS = [
  { src: 'assets/data/chart-1.jpg' },
  { src: 'assets/data/chart-2.jpg' },
  { src: 'assets/data/chart-3.jpg' },
  { src: 'assets/data/chart-4.jpg' },
  { src: 'assets/data/chart-5.jpg' },
  { src: 'assets/data/chart-6.jpg' }
];

/* ── 结局页的视频（文件放到 assets/video/，没文件自动隐藏） ── */
var ENDING_VIDEO = {
  src: 'assets/video/ending.mp4',
  poster: 'assets/video/ending-poster.jpg',
  aspect: '16:9',
  autoplay: true,
  caption: '这是他们真实的样子。'
};
