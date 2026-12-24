// Built-in entries (from content.js). Published Supabase entries replace these.
const journalData = ['kiss', 'vow'].map((id, i) => ({
  id, title: CONTENT[id].title, date: null, type: 'story', sort_order: i + 1,
  description: CONTENT[id].text.join('\n'),
  images: [{ file: CONTENT[id].photo, caption: '1000-7?' }]
}));
