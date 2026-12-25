// English defaults also define the optional labels on each control.
export const copyButton = {
  copy: "Copy", copyItem: (name: string) => `Copy ${name}`,
  copied: "Copied", unavailable: "Copy unavailable",
};

export const dataTable = {
  previous: "Previous", next: "Next", firstPage: "Load first page",
  pages: (name: string) => `${name} pages`,
  records: (name: string) => `${name} records`,
  range: (first: number, last: number, total: number, partial: boolean) =>
    `${first}–${last} of ${total}${partial ? " loaded" : ""}`,
  loading: "Loading records…", noResults: "0 results", empty: "No matching records",
  clearSearch: "Clear search", sort: "Sort by", originalOrder: "Original order",
  sortBy: (column: string) => `Sort by ${column}`,
  sortedBy: (column: string, desc: boolean) => `Sorted by ${column}, ${desc ? "descending" : "ascending"}.`,
  ascending: "Ascending order", descending: "Descending order",
  sortAscending: "Sort ascending", sortDescending: "Sort descending",
  actions: "Actions", details: "Details", detailsFor: (id: string) => `Details for ${id}`,
  selection: "Selection", selectPage: "Select this page", selectRow: (id: string) => `Select ${id}`,
  selected: (count: number) => `${count} selected`,
  allMatches: "all matches", allEligible: "all eligible matches", thisPage: "this page",
  otherPages: (count: number) => `${count} on other pages`,
  selectAll: (count: number, limited: boolean) =>
    `Select all ${count} ${limited ? "eligible matches" : "matches"}`,
  clearSelection: "Clear selection",
  download: "Download CSV",
  downloadAll: (count: number) => `Download all ${count} matching rows across pages`,
  downloadFailed: "Download failed. Try Download CSV again.",
  incompletePage: "The server returned an incomplete page.",
  partial: (loaded: number, total: number) =>
    `Loaded ${loaded} of ${total} records. Load the full result to select or export.`,
};

export const datePicker = {
  date: "Choose date", range: "Choose date range", chooseEnd: "Choose an end date",
  presets: "Presets", clear: "Clear", apply: "Apply", done: "Done",
  chooseMonthYear: (caption: string) => `${caption}, choose month and year`,
  previousYear: "Previous year", nextYear: "Next year",
  startTime: "Start time", endTime: "End time", localTime: "Local time",
  time: "Time", chooseTime: "Choose time",
  hour: "Hour", minute: "Minute", second: "Second", period: "Period", am: "AM", pm: "PM",
  invalid: "Enter a valid date and time.",
  missingTime: "This time doesn’t exist in this time zone. Choose another time.",
  repeatedTime: "This time occurs twice in this time zone. Choose another time.",
  tooEarly: "Choose a later date or time.", tooLate: "Choose an earlier date or time.",
  incomplete: "Choose a complete range.", reversed: "End time must be after start time.",
  tooLong: (days: number) => `Choose up to ${days} days.`,
};
