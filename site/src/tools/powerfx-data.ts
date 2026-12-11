export type Fn = { name: string; cat: string; args: string; desc: string; example: string; min: number; max: number };
// name|category|arguments|description|example|min args|max args (-1 = unlimited)
const RAW = `
If|Logic|condition, then, [else]|Returns one value when a condition is true and another when it is not.|If(Score >= 50, "Pass", "Fail")|2|-1
Switch|Logic|value, match, result, [default]|Compares a value with several cases and returns the first match.|Switch(Status, "New", Blue, "Done", Green, Gray)|3|-1
And|Logic|condition1, condition2, [...]|True only when every condition is true. Works like the && operator.|And(Age >= 18, HasId)|2|-1
Or|Logic|condition1, condition2, [...]|True when at least one condition is true. Works like the double pipe operator.|Or(Role = "Admin", Role = "Owner")|2|-1
Not|Logic|value|Reverses true and false.|Not(IsBlank(txtName.Text))|1|1
IsBlank|Logic|value|True when a value is blank or empty text.|IsBlank(txtName.Text)|1|1
IsEmpty|Logic|table|True when a table or collection has no rows.|IsEmpty(colCart)|1|1
Coalesce|Logic|value1, value2, [...]|Returns the first value that is not blank.|Coalesce(txtNick.Text, "Guest")|1|-1
IfError|Logic|value, fallback|Returns a fallback when the first formula produces an error.|IfError(Value(txtQty.Text), 0)|2|-1
With|Logic|record, formula|Names values once so a formula can reuse them.|With({tax: 0.2}, Price * (1 + tax))|2|2
Text|Text|value, [format]|Converts a number or date to text with an optional format.|Text(Today(), "dd mmm yyyy")|1|3
Concat|Text|table, formula, [separator]|Joins the values from each row of a table into one text.|Concat(colTags, Value, ", ")|2|3
Left|Text|text, count|Takes characters from the start of a text.|Left("PowerApps", 5)|2|2
Mid|Text|text, start, [count]|Takes characters from the middle of a text.|Mid("PowerApps", 6, 4)|2|3
Len|Text|text|Counts the characters in a text.|Len(txtName.Text)|1|1
Upper|Text|text|Converts text to upper case.|Upper(txtCode.Text)|1|1
Substitute|Text|text, old, new, [instance]|Replaces matching text inside another text.|Substitute(txtPhone.Text, " ", "")|3|4
Split|Text|text, separator|Splits text into a one-column table.|Split("a,b,c", ",")|2|2
Find|Text|find, within, [start]|Returns the position of some text, or blank if it is not found.|Find("@", txtEmail.Text)|2|3
StartsWith|Text|text, start|True when a text begins with the given value.|StartsWith(Title, txtSearch.Text)|2|2
IsMatch|Text|text, pattern, [options]|Checks a text against a pattern or regular expression.|IsMatch(txtEmail.Text, Match.Email)|2|3
Value|Text|text, [language]|Converts text to a number.|Value("42.5")|1|2
Today|Date & Time||Current date without a time.|Today()|0|0
Now|Date & Time||Current date and time.|Now()|0|0
Date|Date & Time|year, month, day|Builds a date from its parts.|Date(2026, 12, 31)|3|3
DateAdd|Date & Time|date, number, [unit]|Adds days, months or other units to a date.|DateAdd(Today(), 7, TimeUnit.Days)|2|3
DateDiff|Date & Time|start, end, [unit]|Counts the units between two dates.|DateDiff(StartDate, EndDate, TimeUnit.Days)|2|3
EOMonth|Date & Time|date, months|Returns the last day of a month.|EOMonth(Today(), 0)|2|2
Sum|Math|table, formula|Adds up a column or a list of numbers.|Sum(colOrders, Amount)|1|-1
Average|Math|table, formula|Averages a column or a list of numbers.|Average(colOrders, Amount)|1|-1
Max|Math|table, formula|Finds the largest value.|Max(colOrders, Amount)|1|-1
Round|Math|number, digits|Rounds a number to the given number of decimals.|Round(3.14159, 2)|2|2
Filter|Tables|table, condition, [...]|Returns the rows that match every condition.|Filter(Tasks, Status = "Open")|2|-1
LookUp|Tables|table, condition, [result]|Finds the first row that matches a condition.|LookUp(Users, ID = 5, Email)|2|3
Sort|Tables|table, formula, [order]|Sorts a table by a formula.|Sort(Tasks, DueDate, SortOrder.Ascending)|2|3
SortByColumns|Tables|table, column, [order, ...]|Sorts a table by one or more column names.|SortByColumns(Tasks, "Priority", SortOrder.Descending)|2|-1
FirstN|Tables|table, [count]|Returns the first rows of a table.|FirstN(Tasks, 10)|1|2
CountRows|Tables|table|Counts the rows in a table.|CountRows(Filter(Tasks, Done))|1|1
Distinct|Tables|table, formula|Returns the unique values of a column.|Distinct(Tasks, Category)|2|2
AddColumns|Tables|table, name, formula, [...]|Adds calculated columns to a table.|AddColumns(Users, "Full", First & " " & Last)|3|-1
GroupBy|Tables|table, column, [...], groupName|Groups rows by one or more columns.|GroupBy(Tasks, "Owner", "Rows")|3|-1
ForAll|Tables|table, formula|Runs a formula for every row of a table.|ForAll(colCart, Patch(Orders, Defaults(Orders), {Item: Item}))|2|2
Patch|Data|source, record, changes, [...]|Creates or updates a record in a data source.|Patch(Tasks, Defaults(Tasks), {Title: "New"})|2|-1
Collect|Data|collection, item, [...]|Adds records to a collection.|Collect(colCart, {Item: "Pen", Qty: 2})|2|-1
ClearCollect|Data|collection, item, [...]|Empties a collection, then fills it with new data.|ClearCollect(colOpen, Filter(Tasks, Status = "Open"))|2|-1
Clear|Data|collection|Removes all records from a collection.|Clear(colCart)|1|1
RemoveIf|Data|source, condition, [...]|Deletes the records that match a condition.|RemoveIf(colCart, Qty <= 0)|2|-1
SaveData|Data|collection, name|Saves a collection to the device storage.|SaveData(colCart, "cart")|2|2
Set|App|name, value|Sets a global variable.|Set(gblUser, User().Email)|2|2
UpdateContext|App|{ name: value }|Sets screen-level context variables.|UpdateContext({locOpen: true})|1|1
Navigate|App|screen, [transition], [context]|Moves to another screen.|Navigate(scrHome, ScreenTransition.Fade)|1|3
Notify|App|message, [type], [timeout]|Shows a banner message to the user.|Notify("Saved", NotificationType.Success)|1|3
SubmitForm|App|form|Saves the data in an edit form.|SubmitForm(frmTask)|1|1
Concurrent|App|formula1, formula2, [...]|Runs several formulas at the same time.|Concurrent(ClearCollect(colA, A), ClearCollect(colB, B))|2|-1
SetFocus|App|control|Moves keyboard focus to a control.|SetFocus(txtName)|1|1
RGBA|App|red, green, blue, alpha|Builds a color from its parts.|RGBA(116, 39, 116, 1)|4|4
JSON|App|data, [format]|Turns a table or record into JSON text.|JSON(colCart, JSONFormat.IndentFour)|1|2
ParseJSON|App|jsonText|Reads JSON text into an untyped object.|ParseJSON(txtJson.Text)|1|1
`;
export const FUNCS: Fn[] = RAW.trim().split('\n').map((l) => {
  const [name, cat, args, desc, example, min, max] = l.split('|');
  return { name, cat, args, desc, example, min: +min, max: +max };
});
// Other valid Power Fx functions, so the checker does not flag them as unknown.
export const EXTRA = `Abs Acos Asin Atan Atan2 Blank Boolean Ceiling Char Clock Concatenate Cos Count CountA CountIf DateTimeValue DateValue Day Days Defaults Degrees DecimalValue DropColumns EditForm EncodeUrl EndsWith Error Exit Exp First Floor GUID Hour HashTags Hyperlink Index Int IsError IsNumeric IsToday IsType Language Last LastN Launch Left Ln Log Lower Match MatchAll Min Minute Mod Month NewForm Offset Param Pi Power Proper Radians Rand RandBetween Refresh Remove RenameColumns Replace Reset ResetForm Revert Right RoundDown RoundUp Search Second Sequence ShowColumns Shuffle Sin Sqrt Table Tan Time TimeValue TimeZoneOffset Trace Trim TrimEnds Ungroup UpdateIf User Weekday WeekNum Year Back ColorFade ColorValue HSLA LoadData Connection Copy Download Choices Navigate`.split(' ');
