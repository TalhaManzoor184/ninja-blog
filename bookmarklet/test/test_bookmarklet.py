"""Runs the built bookmarklet on a mock Dynamics 365 form (fake Xrm + Web API) and checks every button.

python bookmarklet/test/test_bookmarklet.py   (needs: pip install playwright && playwright install chromium)
"""
import json
import pathlib
import sys
import urllib.parse

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
BOOKMARK = (ROOT / "dist" / "ninja-pane.bookmarklet.txt").read_text().strip()
CODE = urllib.parse.unquote(BOOKMARK[len("javascript:"):])
ORG = "https://contoso.crm.dynamics.com"

MOCK = r"""
<!doctype html><html><body><h1>Account form</h1><script>
function ctrl(name, label, attr){ var l=label, vis=true, dis=false; return {getName:()=>name,getLabel:()=>l,setLabel:(x)=>{l=x},getAttribute:()=>attr,
  getVisible:()=>vis,setVisible:(v)=>{vis=v},getDisabled:()=>dis,setDisabled:(d)=>{dis=d},_setDisabled:(d)=>{dis=d},_vis:(v)=>{vis=v}} }
function attr(name, type, value, text){ var a={getName:()=>name,getAttributeType:()=>type,getValue:()=>value,getRequiredLevel:()=>name==='name'?'required':'none',
  getIsDirty:()=>name==='telephone1',getText:()=>text, controls:null}; return a }
var A=[attr('name','string','Contoso <b>Ltd</b>'), attr('telephone1','string','555-0100'), attr('industrycode','optionset',3,'Consulting'),
       attr('primarycontactid','lookup',[{id:'{AAA-1}',name:'Ali Khan',entityType:'contact'}]), attr('createdon','datetime',new Date('2026-01-02T03:04:05Z'))];
var C=[ctrl('name','Account Name',A[0]), ctrl('telephone1','Main Phone',A[1]), ctrl('industrycode','Industry',A[2]), ctrl('primarycontactid','Primary Contact',A[3]),
       ctrl('createdon','Created On',A[4]), ctrl('Contacts','Contacts subgrid',null)];
A.forEach((a,i)=>{a.controls={get:(n)=>C[i]}});
C[4]._vis(false); C[1]._setDisabled(true);
function sec(n,l){var lab=l,vis=true;return{getName:()=>n,getLabel:()=>lab,setLabel:(x)=>{lab=x},getVisible:()=>vis,setVisible:(v)=>{vis=v},_h:()=>{vis=false}}}
var S=[sec('ACCOUNT_INFORMATION','Account Information'), sec('hidden_sec','Hidden')]; S[1]._h();
var tab={getName:()=>'SUMMARY_TAB',_l:'Summary',getLabel(){return this._l},setLabel(x){this._l=x},getVisible:()=>true,setVisible(){},sections:{forEach:(f)=>S.forEach(f)}};
window.Xrm={
  Page:{data:{entity:{getEntityName:()=>'account',getId:()=>'{11111111-2222-3333-4444-555555555555}',attributes:{get:()=>A}}},
        ui:{controls:{forEach:(f)=>C.forEach(f)},tabs:{forEach:(f)=>[tab].forEach(f)}}},
  Utility:{getGlobalContext:()=>({getClientUrl:()=>location.origin,getVersion:()=>'9.2.26011.100',
      userSettings:{userName:'Talha Manzoor',userId:'{U-1}',languageId:1033,roles:{get:()=>[{name:'System Administrator'},{name:'Sales Manager'}]}},
      organizationSettings:{uniqueName:'contoso',organizationId:'{O-1}'}}),
    getEntityMetadata:(n)=>Promise.resolve({EntitySetName:n+'s'}),
    getPageContext:()=>({input:{entityName:'account'}})}
};
</script></body></html>
"""

COLUMNS = {"value": [
    {"LogicalName": "name", "SchemaName": "Name", "AttributeType": "String", "IsCustomAttribute": False,
     "DisplayName": {"UserLocalizedLabel": {"Label": "Account Name"}}, "RequiredLevel": {"Value": "ApplicationRequired"}},
    {"LogicalName": "new_tier", "SchemaName": "new_Tier", "AttributeType": "Picklist", "IsCustomAttribute": True,
     "DisplayName": {"UserLocalizedLabel": {"Label": "<img src=x onerror=alert(1)>Tier"}}, "RequiredLevel": {"Value": "None"}},
]}
PICK = {"value": [{"LogicalName": "industrycode", "OptionSet": {"Options": [
    {"Value": 1, "Label": {"UserLocalizedLabel": {"Label": "Accounting"}}},
    {"Value": 3, "Label": {"UserLocalizedLabel": {"Label": "Consulting"}}}]}, "GlobalOptionSet": None}]}
STATUS = {"value": [{"LogicalName": "statuscode", "OptionSet": {"Options": [{"Value": 1, "Label": {"UserLocalizedLabel": {"Label": "Active"}}}]}}]}


def main():
    fails = []

    def check(cond, msg):
        print(("PASS " if cond else "FAIL ") + msg)
        if not cond:
            fails.append(msg)

    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(permissions=["clipboard-read", "clipboard-write"])
        page = ctx.new_page()
        errors, popups, dialogs, seen = [], [], [], []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("dialog", lambda d: (dialogs.append(d.message), d.dismiss()))
        ctx.on("page", lambda pg: popups.append(pg.url))

        def route(r):
            u = r.request.url
            seen.append(u)
            if "/main.aspx" in u:
                return r.fulfill(body=MOCK, content_type="text/html")
            if "PicklistAttributeMetadata" in u and "MultiSelect" not in u:
                return r.fulfill(body=json.dumps(PICK), content_type="application/json")
            if "MultiSelectPicklistAttributeMetadata" in u:
                return r.fulfill(body=json.dumps({"value": []}), content_type="application/json")
            if "StatusAttributeMetadata" in u:
                return r.fulfill(body=json.dumps(STATUS), content_type="application/json")
            if "/Attributes?" in u:
                return r.fulfill(body=json.dumps(COLUMNS), content_type="application/json")
            return r.fulfill(status=200, body="{}", content_type="application/json")

        ctx.route(ORG + "/**", route)
        page.goto(ORG + "/main.aspx?appid=abc&pagetype=entityrecord&etn=account")
        page.evaluate(CODE)
        pane = page.locator("#__ninja_pane")
        check(pane.is_visible(), "panel opens")
        check("account" in pane.inner_text() and "11111111-2222-3333-4444-555555555555" in pane.inner_text(), "header shows table and record id")

        def click(name):
            pane.get_by_role("button", name=name, exact=True).click()
            page.wait_for_timeout(250)

        click("Logical names")
        labels = page.evaluate("Xrm.Page.ui.controls.get ? null : (()=>{var o=[];Xrm.Page.ui.controls.forEach(c=>o.push(c.getLabel()));return o})()")
        check(labels[:3] == ["name", "telephone1", "industrycode"] and labels[5] == "Contacts", f"labels become logical names {labels}")
        tabl = page.evaluate("(()=>{var o=[];Xrm.Page.ui.tabs.forEach(t=>{o.push(t.getLabel());t.sections.forEach(s=>o.push(s.getLabel()))});return o})()")
        check(tabl == ["SUMMARY_TAB", "ACCOUNT_INFORMATION", "hidden_sec"], f"tab/section names {tabl}")
        click("Display names")
        labels = page.evaluate("(()=>{var o=[];Xrm.Page.ui.controls.forEach(c=>o.push(c.getLabel()));return o})()")
        check(labels[0] == "Account Name" and labels[1] == "Main Phone", "labels restored")

        click("Form fields")
        t = pane.inner_text()
        check("Form fields (5)" in t and "Consulting = 3" in t and "Ali Khan (contact: AAA-1)" in t and "2026-01-02T03:04:05.000Z" in t, "form fields table with values")
        check("Contoso <b>Ltd</b>" in t and pane.locator("b").count() == 0, "field values are escaped, not HTML")
        pane.locator("input[placeholder='Search…']").fill("phone")
        vis = pane.locator("tr:visible").count()
        check(vis == 2, f"search filters rows ({vis} visible incl. header)")

        click("Table columns")
        page.wait_for_timeout(300)
        t = pane.inner_text()
        check("account columns (2)" in t and "new_Tier" in t and "custom" in t, "table columns from Web API")
        check(pane.locator("img").count() == 0 and not dialogs, "metadata labels are escaped (no injected img/alert)")
        check(any("EntityDefinitions(LogicalName='account')/Attributes" in u for u in seen), "calls Dataverse metadata API on same org")

        click("Choice values")
        page.wait_for_timeout(300)
        t = pane.inner_text()
        check("choice values (3)" in t and "Consulting" in t and "statuscode" in t, "choice values incl. status reason")

        click("Copy record ID")
        clip = page.evaluate("navigator.clipboard.readText()")
        check(clip == "11111111-2222-3333-4444-555555555555", f"copies record id ({clip})")
        click("Copy record URL")
        clip = page.evaluate("navigator.clipboard.readText()")
        check(clip == ORG + "/main.aspx?appid=abc&pagetype=entityrecord&etn=account&id=11111111-2222-3333-4444-555555555555", f"copies record url ({clip})")

        click("Open in Web API")
        page.wait_for_timeout(500)
        check(any("/api/data/v9.2/accounts(11111111-2222-3333-4444-555555555555)" in u for u in popups + seen), f"opens record in Web API {popups}")

        click("Show hidden")
        hv = page.evaluate("(()=>{var o=[];Xrm.Page.ui.controls.forEach(c=>o.push(c.getVisible()));Xrm.Page.ui.tabs.forEach(t=>t.sections.forEach(s=>o.push(s.getVisible())));return o})()")
        check(all(hv), "hidden field and section shown")
        click("Unlock fields")
        dis = page.evaluate("(()=>{var o=[];Xrm.Page.ui.controls.forEach(c=>o.push(c.getDisabled()));return o})()")
        check(not any(dis), "read-only field unlocked on screen")

        click("Changed fields")
        check("Changed fields (1)" in pane.inner_text() and "telephone1" in pane.inner_text(), "dirty fields")

        click("Environment")
        t = pane.inner_text()
        check("System Administrator, Sales Manager" in t and "contoso" in t and "9.2.26011.100" in t, "environment info")
        pane.locator("td", has_text="contoso.crm.dynamics.com").first.click()
        clip = page.evaluate("navigator.clipboard.readText()")
        check(clip == ORG, "click value copies it")

        page.screenshot(path=str(ROOT / "test" / "panel.png"))
        page.evaluate(CODE)  # second click closes
        check(page.locator("#__ninja_pane").count() == 0, "clicking the bookmark again closes the panel")

        # Not a Dynamics page: friendly message
        p2 = ctx.new_page()
        p2.on("dialog", lambda d: (dialogs.append(d.message), d.dismiss()))
        p2.set_content("<p>hello</p>")
        p2.evaluate(CODE)
        check(any("open a Dynamics 365" in d for d in dialogs), "friendly message outside Dynamics")
        check(not errors, f"no page errors {errors}")
        b.close()
    print("\n%d failure(s)" % len(fails))
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
