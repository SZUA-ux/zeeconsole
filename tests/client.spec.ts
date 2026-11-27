import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

test('proposal checkout, recovery, shared project, revisions and returning account',async({page,context})=>{
 test.setTimeout(65000);
 const failures:string[]=[];
 const observe=(p:typeof page)=>{p.on('pageerror',error=>failures.push(error.message));p.on('console',m=>{if(m.type()==='error')failures.push(m.text());});};
 observe(page);
 const operator=await context.newPage();
 observe(operator);
 await operator.goto('/leads/lead-1/strategy');
 await operator.getByLabel('Video concept 1').fill('Consultation walkthrough · Explain what a visit involves.');
 await operator.getByRole('button',{name:'Save proposal'}).click();
 const path=await operator.getByRole('link',{name:'Preview proposal'}).getAttribute('href');
 expect(path).toMatch(/^\/proposal\/[-\w]{36}$/);
 await page.goto(path!);
 await expect(page.getByRole('heading',{name:'Fieldwork Dental'})).toBeVisible();
 await expect(page.getByText(/Consultation walkthrough/)).toBeVisible();
 await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',/noindex/);
 await expect(page.getByText('£149.70',{exact:true})).toBeVisible();
 await expect(page.getByText('£349.30',{exact:true})).toBeVisible();
 if(process.env.PREVIEW_DIR){
  await mkdir(process.env.PREVIEW_DIR,{recursive:true});
  await page.setViewportSize({width:1440,height:1040});
  await page.screenshot({path:process.env.PREVIEW_DIR+'/proposal-1440.png',fullPage:true});
 }
 await page.getByRole('checkbox',{name:/Add photography/}).check();
 await page.getByRole('button',{name:'Choose your filming date'}).click();
 await expect(page.getByText('£648.00',{exact:true})).toBeVisible();
 await page.getByLabel('Demo filming slot').selectOption({index:1});
 const slot=await page.getByLabel('Demo filming slot').inputValue();
 await page.getByLabel('Contact name').fill('Alex Demo');
 await page.getByLabel('Demo email',{exact:true}).fill('alex@studio.example');
 await page.getByLabel('Filming address').fill('10 Example Lane, Bristol');
 await page.getByRole('button',{name:'Review order and agreement'}).click();
 await expect(page.getByText(/Agreement version ZC-DEMO-1/)).toBeVisible();
 await page.getByLabel('Typed name').fill('Alex Demo');
 await page.getByLabel(/I accept this demo agreement/).check();
 await page.getByRole('button',{name:'Continue to demo checkout'}).click();
 for(const [button,status] of [['Simulate failure','failed'],['Simulate cancellation','cancelled'],['Simulate pending','pending']]){
  await page.getByRole('button',{name:button}).click();
  await expect(page.getByRole('status').filter({hasText:new RegExp('Demo payment '+status)})).toBeVisible();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('z-console-v1')!).jobs.filter((j:{project?:unknown})=>j.project).length)).toBe(0);
 }
 await page.reload();
 await expect(page.getByRole('button',{name:'Simulate success'})).toBeVisible();
 await page.getByRole('button',{name:'Simulate success'}).dblclick();
 await expect(page.getByRole('heading',{name:'Demo booking recorded'})).toBeVisible();
 await expect(page.getByRole('link',{name:'Create your account'})).toBeVisible();
 await page.reload();
 await expect(page.getByRole('heading',{name:'Demo booking recorded'})).toBeVisible();
 await page.goto('/portal/access');
 await page.getByLabel('Booking demo email').fill('alex@studio.example');
 await page.getByRole('button',{name:'Create your account'}).click();
 await expect(page.getByRole('heading',{name:'Fieldwork Dental'})).toBeVisible();
 for(const amount of ['£648.00','£194.40','£453.60'])await expect(page.getByText(amount,{exact:true})).toBeVisible();
 await expect(page.getByText('10 Example Lane, Bristol')).toBeVisible();
 await expect(page.getByText(new RegExp(slot.split('T')[1]+' London'))).toBeVisible();
 const portal=new URL(page.url()).pathname;
 const id=portal.split('/').at(-1);
 await page.getByRole('link',{name:'Project',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Accepted agreement'})).toBeVisible();
 await page.getByLabel('What should the videos achieve?').fill('Explain the sample consultation.');
 await page.getByRole('button',{name:'Save briefing questionnaire'}).click();
 await page.getByRole('link',{name:'Messages',exact:true}).click();
 await page.getByLabel('Message to the studio').fill('Can we film in the lobby first?');
 await page.getByRole('button',{name:'Send demo message'}).click();
 await operator.goto('/jobs/'+id);
 await expect(operator.getByText('Explain the sample consultation.')).toBeVisible();
 await expect(operator.getByText('Can we film in the lobby first?')).toBeVisible();
 await operator.getByLabel('Reply to client').fill('Yes, we can start in the lobby.');
 await operator.getByRole('button',{name:'Send portal reply'}).click();
 await expect(page.getByText('Yes, we can start in the lobby.')).toBeVisible();
 await operator.getByLabel('Vertical video 1',{exact:true}).selectOption('Ready');
 await operator.getByRole('button',{name:'Publish ready demo files'}).click();
 await page.getByRole('link',{name:'Files',exact:true}).click();
 await expect(page.locator('video')).toBeVisible();
 const response=await page.request.get('/demo/production-sample.mp4');
 expect(response.ok()).toBeTruthy();
 await page.getByLabel('Consolidated revision notes').fill('Hold the opening shot longer.');
 await page.getByRole('button',{name:'Request one revision round'}).click();
 await expect(operator.getByText('Hold the opening shot longer.')).toBeVisible();
 await operator.getByRole('button',{name:'Publish revised demo delivery'}).click();
 await expect(page.getByRole('button',{name:'Request one revision round'})).toHaveCount(0);
 await page.getByRole('button',{name:'Approve delivery'}).click();
 await expect(operator.getByText('Delivery 2 · Approved')).toBeVisible();
 await page.getByRole('link',{name:'Overview',exact:true}).click();
 await page.getByRole('status').filter({hasText:'Delivery approved'}).waitFor({state:'hidden'});
 if(process.env.PREVIEW_DIR){
  await page.screenshot({path:process.env.PREVIEW_DIR+'/portal-1440.png',fullPage:true});
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:process.env.PREVIEW_DIR+'/portal-390.png',fullPage:true});
 }
 await page.getByRole('button',{name:'Simulate balance payment'}).click();
 await page.getByRole('button',{name:'Record demo balance'}).click();
 await expect(page.getByText('£0.00',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Sign out of demo'}).click();
 await page.goto(portal);
 await expect(page.getByRole('link',{name:'Demo account access'})).toBeVisible();
 await page.goto('/portal/access');
 await page.getByLabel('Booking demo email').fill('ALEX@STUDIO.EXAMPLE');
 await page.getByRole('button',{name:'Access your existing account'}).click();
 await expect(page.getByRole('heading',{name:'Fieldwork Dental'})).toBeVisible();
 const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('z-console-v1')!));
 expect(state.accounts).toEqual(['alex@studio.example']);
 expect(state.jobs.filter((j:{project?:unknown})=>j.project)).toHaveLength(1);
 expect(state.jobs.find((j:{id:string})=>j.id===id).payments).toHaveLength(2);
 expect(failures).toEqual([]);
});

test('proposal and access layouts fit mobile and tablet',async({page})=>{
 await page.goto('/leads/lead-4/strategy');
 const link=await page.getByRole('link',{name:'Preview proposal'}).getAttribute('href');
 for(const width of [360,390,768]){
  await page.setViewportSize({width,height:844});
  await page.goto(link!);
  await expect(page.getByRole('heading',{name:'Still House Studio'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  if(width===390&&process.env.PREVIEW_DIR)await page.screenshot({path:process.env.PREVIEW_DIR+'/proposal-390.png',fullPage:true});
  await page.getByRole('button',{name:'Choose your filming date'}).click();
  await expect(page.getByLabel('Demo filming slot')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  await page.goto('/portal/access');
  await expect(page.getByLabel('Booking demo email')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
 }
});
