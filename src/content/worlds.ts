export type Language = 'en' | 'zh';
export const identities = [
  {id:'cultural-researcher', en:'Cultural Researcher', zh:'文化研究者', before:{en:'',zh:''}, after:{en:',',zh:'、'}},
  {id:'art-educator', en:'Art Educator', zh:'艺术教育者', before:{en:'',zh:''}, after:{en:'',zh:''}},
  {id:'visual-designer', en:'Visual Designer', zh:'视觉设计师', before:{en:'and ',zh:'与'}, after:{en:'.',zh:'。'}},
] as const;
export const worlds = [
{id:'about',letter:'T',en:'THE CREATOR (ABOUT ME)',zh:'我是（关于我）',note:'',noteZh:''},
{id:'work',letter:'H',en:'HERE (PAST & NOW)',zh:'来去（过去与现在）',note:'Here is my hometown Fuping,\nnow based in Shanghai.',noteZh:'家乡在富平，\n现居上海。'},
{id:'games',letter:'I',en:'INTEREST (PORTFOLIO)',zh:'兴趣（作品集）',note:'I love art and design, cultural publishing and entertainment design.',noteZh:'我热爱艺术设计、文化出版以及娱乐设计。'},
{id:'social',letter:'S',en:'SOCIAL (PLATFORM)',zh:'社交（平台）',note:'Social Identity.',noteZh:'在各处找到我。'},
{id:'life',letter:'H',en:'HAPPY (PRACTICE)',zh:'快乐（练习）',note:'Happy maker.\nSometimes I just make things\nfor fun.',noteZh:'快乐的创作者。\n有时创作，\n只是为了好玩。'},
{id:'ideas',letter:'I',en:'I WILL (ARCHIVE)',zh:'我会（档案）',note:'I’ll keep creating interesting content.',noteZh:'我会持续创作有趣的内容。'},
] as const;
