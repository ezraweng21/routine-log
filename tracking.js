'use strict';

const nutrients = [
  { name:'Calories', unit:'kcal', max:10000 },
  { name:'Protein', unit:'g', max:1000 },
  { name:'Carbs', unit:'g', max:2000 },
  { name:'Fat', unit:'g', max:1000 }
];
const checkInRatings = ['Low','Okay','Good'];
const extraRecipes = [
  ['b6','Breakfast','Bagel breakfast','Have a bagel with peanut butter, milk, and fruit. For a savory option, use egg and cheese.'],
  ['b7','Breakfast','Frozen waffles and yogurt','Heat waffles and top with Greek yogurt and sliced banana. Add peanut butter if you like it.'],
  ['b8','Breakfast','Greek yogurt bowl','Combine Greek yogurt, banana or berries, granola, and nut or seed butter.'],
  ['b9','Breakfast','Savory breakfast leftovers','Reheat a portion of chicken and rice or a bean-and-cheese burrito.'],
  ['l5','Lunch','Burger or chicken sandwich','Have the sandwich and a side. Add milk, fruit, or yogurt if the lunch leaves you hungry.'],
  ['l6','Lunch','Soup and sandwich','Pair soup with a sandwich or serve it with bread, cheddar, and fruit.'],
  ['l7','Lunch','Salad and a side','Include chicken or beans. Add bread, a wrap, or yogurt if you want a larger lunch.'],
  ['l8','Lunch','Bean wrap from home','Fill a tortilla with beans, rice, salsa, and shredded cheese.'],
  ['l9','Lunch','Lunch leftovers','Pack chicken and rice, pasta, or chili in an insulated lunch bag with cold packs. Reheat if a microwave is available.'],
  ['s6','Snack','Cheese, crackers, and fruit','Pack cheese sticks, crackers, and an apple or orange.'],
  ['s7','Snack','Pita and hummus','Have pita with hummus and carrots or bell peppers. Add yogurt if you want more.'],
  ['s8','Snack','Quick quesadilla','Heat a tortilla with beans and shredded cheese until the filling is hot.'],
  ['s9','Snack','Yogurt and mashed banana','Mash a banana into smooth yogurt. Have milk alongside if you like it.'],
  ['s10','Snack','Bagel and milk','Pick up a bagel and a carton of milk when you forget your snack.'],
  ['d6','Dinner','Chili bowl','Serve turkey or bean chili with rice, bread, or a baked potato. Add cheese if you like it.'],
  ['d7','Dinner','Eggs and potatoes','Pair scrambled eggs with roasted potatoes or toast, fruit, and milk.'],
  ['d8','Dinner','Tofu or chicken stir-fry','Cook tofu or chicken with frozen vegetables and your preferred sauce. Serve over rice or noodles.'],
  ['d9','Dinner','Loaded baked potato','Split a baked potato and top it with beans, cheddar, salsa, and plain Greek yogurt.'],
  ['d10','Dinner','Taco plate','Fill tortillas with meat or beans, cheese, and salsa. Add a vegetable or fruit on the side.'],
  ['d11','Dinner','Family dinner','Use the main meal you have at home. Add an easy side such as rice, bread, yogurt, or fruit as needed.']
];
const foodRecommendations = {
  school: {text:'Use one quick breakfast and one snack you can take with you. Keep buying school lunch if it works.', picks:['b3','s1','l1']},
  club: {text:'Pack something you can eat before the club, then use a quick dinner when you get home.', picks:['s1','s5','d5']},
  off: {text:'Try one recipe you can make again or pack as leftovers.', picks:['b2','d1','d3']}
};
const standardRecipes = [...DATA.meals, ...extraRecipes];

let foodPanel = 'log';
let recipeCategory = 'All';
let recipeQuery = '';

function emptyCheckIn() { return { weight:null, unit:null, energy:'', appetite:'', note:'' }; }

function normalizeCheckIn(raw) {
  const value = isObject(raw) ? raw : {};
  const unit = value.unit === 'kg' ? 'kg' : 'lb';
  return {
    weight: validBodyWeight(value.weight,unit) ? value.weight : null,
    unit: validBodyWeight(value.weight,unit) ? unit : null,
    energy: checkInRatings.includes(value.energy) ? value.energy : '',
    appetite: checkInRatings.includes(value.appetite) ? value.appetite : '',
    note: clean(value.note,500)
  };
}

function validBodyWeight(value,unit) {
  return Number.isFinite(value) && value > 0 && value <= (unit === 'kg' ? 455 : 1000);
}

function hasCheckIn(check) { return !!(check.weight !== null || check.energy || check.appetite || check.note); }

function normalizeNutrition(values) {
  return nutrients.map(({max},i)=>{
    const value = Array.isArray(values) ? values[i] : null;
    return Number.isFinite(value) && value >= 0 && value <= max ? value : null;
  });
}

function validServings(value) { return Number.isFinite(value) && value > 0 && value <= 20; }

function normalizeRecipes(raw) {
  const seen=new Set();
  return list(raw).flatMap(recipe=>{
    if(!Array.isArray(recipe)) return [];
    const [id,slot,name,description,values]=recipe;
    if(!validId(id)||!id.startsWith('x')||seen.has(id)||!mealSlots.includes(slot)||!clean(name)) return [];
    seen.add(id);
    return [[id,slot,clean(name),clean(description,700),normalizeNutrition(values)]];
  });
}

function normalizeFoodLog(raw) {
  const seen=new Set();
  return list(raw).flatMap(entry=>{
    if(!validId(entry?.id)||seen.has(entry.id)||!mealSlots.includes(entry.slot)||
      !clean(entry.name)||!validServings(entry.servings)) return [];
    seen.add(entry.id);
    return [{id:entry.id,slot:entry.slot,name:clean(entry.name),servings:entry.servings,
      nutrition:normalizeNutrition(entry.nutrition)}];
  });
}

function recipes(saved=state.recipes) { return [...standardRecipes,...saved]; }

function formatAmount(number,digits=1) {
  return new Intl.NumberFormat(undefined,{maximumFractionDigits:digits}).format(number);
}
function checkInDateLabel(id) {
  return new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',year:'numeric'}).format(fromId(id));
}
function convertWeight(value,from,to) {
  if(from===to)return value;
  return to==='kg' ? value*0.45359237 : value/0.45359237;
}

function weightStats(id) {
  const cutoff=plusDays(id,-6);
  const samples=Object.keys(state.days).filter(date=>date>=cutoff&&date<=id)
    .map(date=>day(date).checkIn).filter(c=>c.weight!==null);
  const total=samples.reduce((sum,c)=>sum+convertWeight(c.weight,c.unit,state.checkInUnit),0);
  return {count:samples.length, average:samples.length ? total/samples.length : null};
}
function ratingField(label,name,value) {
  return `<label class="field-label">${esc(label)}
    <select class="input" name="${name}">${[opt('','Optional',value),...checkInRatings.map(item=>opt(item,item,value))].join('')}</select></label>`;
}
function notesField(label,name,value,max=500,rows=3) {
  return `<label class="field-label">${esc(label)}<textarea class="input" name="${name}" rows="${rows}" maxlength="${max}">${esc(value)}</textarea></label>`;
}

function checkInCardSummary(c) {
  if(c.weight!==null) return `${formatAmount(c.weight,2)} ${c.unit} logged`;
  return hasCheckIn(c)?'Check-in saved':'Add a check-in';
}

function renderCheckIn() {
  const c=day().checkIn;
  const unit=c.unit??state.checkInUnit;
  const {count,average}=weightStats(focusDate);
  const recent=Object.keys(state.days).filter(id=>id<=focusDate&&hasCheckIn(day(id).checkIn)).sort().reverse().slice(0,14);
  const table=recent.length?`<div class="table-wrap"><table class="history-table">
    <thead><tr><th scope="col">Date</th><th scope="col">Weight</th><th scope="col">Energy</th><th scope="col">Appetite</th></tr></thead>
    <tbody>${recent.map(id=>{
      const entry=day(id).checkIn;
      const display=entry.weight===null?'—':`${formatAmount(entry.weight,2)} ${entry.unit}`;
      return `<tr><td>${button(checkInDateLabel(id),'pick-date',id,'small')}</td><td>${display}</td><td>${esc(entry.energy||'—')}</td><td>${esc(entry.appetite||'—')}</td></tr>`;
    }).join('')}</tbody></table></div>`:'<p class="empty">Saved entries appear here. Use the date picker to add or edit a past entry.</p>';
  return `${head('Check-in','Log weight, energy, appetite, or a note for any date.')}${dateNav()}
    <div class="grid">
      <section class="card"><div class="card-head"><h2>Daily check-in</h2>${hasCheckIn(c)?'<span class="pill">Saved</span>':''}</div>
        <form data-form="check-in" class="form-grid">
          <label class="field-label">Weight <span class="micro">Optional</span><input class="input" name="body-weight" type="number" min="0.01" max="1000" step="any" inputmode="decimal" value="${c.weight??''}"></label>
          <label class="field-label">Unit<select class="input" name="body-unit">${opt('lb','Pounds (lb)',unit)}${opt('kg','Kilograms (kg)',unit)}</select></label>
          <details class="details wide" ${c.energy||c.appetite||c.note?'open':''}><summary>Energy, appetite, and notes</summary>
            <div class="form-grid gap">${ratingField('Energy','energy',c.energy)}${ratingField('Appetite','appetite',c.appetite)}
            <div class="wide">${notesField('Notes','note',c.note)}</div></div>
          </details>
          <div class="buttons wide"><button class="btn primary" type="submit">Save check-in</button>${hasCheckIn(c)?button('Clear check-in','clear-check-in','','small'):''}</div>
        </form>
      </section>
      <div class="stack"><section class="card"><div class="card-head"><h2>Last 7 days</h2></div>
        <p class="reading">${average===null?'—':`${formatAmount(average)} <small>${state.checkInUnit}</small>`}</p>
        <p class="micro">${count?`Average of ${count} ${count===1?'entry':'entries'} ending ${checkInDateLabel(focusDate)}.`:'Add a weight whenever you want to start an average.'}</p>
      </section>
      <section class="hint"><b>Checking your trend</b><p class="compact">If you choose to weigh in, use similar conditions each time. A single reading can move around. If weight keeps dropping after normal eating resumes, bring the trend to your pediatrician.</p>${links('weight')}</section></div>
    </div>
    <section class="card gap"><div class="card-head"><h2>Recent check-ins</h2></div>${table}</section>`;
}

function nutritionSummary(entries) {
  const summary=nutrients.map(()=>({sum:0,known:0}));
  for(const entry of entries){
    entry.nutrition.forEach((amount,i)=>{
      if(amount===null) return;
      summary[i].sum+=amount*entry.servings;
      summary[i].known++;
    });
  }
  return summary;
}

function foodMetricLine(values,servings=1) {
  const chips=nutrients.flatMap(({name,unit},i)=>{
    if(values[i]===null) return [];
    const num=formatAmount(values[i]*servings,i===0?0:1);
    return [`<span>${num} ${i===0?unit:`g ${name.toLowerCase()}`}</span>`];
  });
  return chips.length?`<div class="macro">${chips.join('')}</div>`:'';
}
function foodMacroSummary(log) {
  const values=nutritionSummary(log);
  return `<div class="macro-grid">${nutrients.map(({name,unit},i)=>{
    const {known,sum}=values[i];
    const missing=log.length-known;
    return `<div class="metric"><span>${name}</span><strong>${known?`${formatAmount(sum,i===0?0:1)} <small>${unit}</small>`:'—'}</strong>
      ${missing?`<small class="micro">${missing} ${missing===1?'entry':'entries'} without a value</small>`:''}</div>`;
  }).join('')}</div>`;
}
function renderPlannedMeals(d) {
  return mealSlots.map(slot=>{
    const m=meal(d.meals[slot]);
    return `<div class="list-row"><div><span class="micro">${slot}</span><p><b>${m?esc(m[2]):'No plan'}</b></p></div>
      <div class="buttons">${m?button('Log this','food-log-recipe',m[0],'small')+button('Clear','clear-meal',slot,'small'):button('Browse','food-recipes',slot,'small')}</div></div>`;
  }).join('');
}
function renderFoodLog(d) {
  return mealSlots.map(slot=>{
    const entries=d.foodLog.filter(e=>e.slot===slot);
    if(!entries.length) return '';
    return `<div class="food-slot"><h3>${slot}</h3>${entries.map(entry=>`<div class="list-row"><div><b>${esc(entry.name)}</b>
      <p class="micro">${formatAmount(entry.servings,3)} ${entry.servings===1?'serving':'servings'}</p>
      ${foodMetricLine(entry.nutrition,entry.servings)||'<p class="micro">Nutrition unentered</p>'}
      </div>${button('Edit','food-edit-log',entry.id,'small')}</div>`).join('')}</div>`;
  }).join('');
}
function renderRecommendations() {
  const type=typeFor(), rec=foodRecommendations[type];
  const title=type==='off'?'Ideas for a day off':`Ideas for a ${DATA.types[type].name.toLowerCase()} day`;
  return `<section class="card"><div class="card-head"><h2>${esc(title)}</h2></div>
    <p class="compact">${esc(rec.text)}</p><div class="stack gap">
    ${rec.picks.map(id=>{const m=meal(id);return `<div class="list-row"><div><b>${esc(m[2])}</b><p class="micro">${m[1]}</p></div>${button('View','food-view-recipe',id,'small')}</div>`;}).join('')}
    </div>${links('food')}</section>`;
}
function renderFoodOverview(d) {
  return `<div class="grid">
    <div class="stack">
      <section class="card"><div class="card-head"><h2>Logged totals</h2><span class="pill">${d.foodLog.length} ${d.foodLog.length===1?'entry':'entries'}</span></div>
        ${foodMacroSummary(d.foodLog)}<p class="note">Totals use the nutrition values you logged. Planned meals show separately.</p>
      </section>
      <section class="card"><div class="card-head"><h2>What you ate</h2><div class="buttons">${button('Log food','food-add-log','','small primary')}${button('Log from recipes','food-recipes','','small')}</div></div>
        ${d.foodLog.length?renderFoodLog(d):'<p class="empty">Add something you ate, use a recipe, or log a meal from your plan.</p>'}
      </section>
    </div>
    <div class="stack"><section class="card"><div class="card-head"><h2>Meal plan</h2></div>${renderPlannedMeals(d)}</section>${renderRecommendations()}</div>
  </div>`;
}

function matchingRecipes() {
  const query=recipeQuery.trim().toLowerCase();
  return recipes().filter(m=>
    (recipeCategory==='All'||(recipeCategory==='My recipes'?m[0].startsWith('x'):m[1]===recipeCategory)) &&
    (!query||`${m[2]} ${m[3]}`.toLowerCase().includes(query)));
}
function recipeCard(m,d) {
  const [id,slot,name,description,values]=m;
  const planned=d.meals[slot]===id;
  return `<article class="recipe ${planned?'selected':''}"><p class="micro">${slot}${id.startsWith('x')?' · Your recipe':''}</p>
    <h3>${esc(name)}</h3><p>${esc(description)||'No preparation notes yet.'}</p>
    ${foodMetricLine(normalizeNutrition(values))||'<p class="micro">Add nutrition when you log a serving.</p>'}
    <div class="buttons">${button('Log serving','food-log-recipe',id,'small primary')}${planned?'<span class="pill">Planned</span>':button('Plan meal','choose-meal',id,'small')}${id.startsWith('x')?button('Edit','recipe-edit',id,'small'):''}</div>
    </article>`;
}
function renderRecipeResults(d=day()) {
  const matches=matchingRecipes();
  return `<p class="note" role="status">${matches.length} ${matches.length===1?'recipe':'recipes'}</p>
    ${matches.length?`<div class="menu-grid">${matches.map(m=>recipeCard(m,d)).join('')}</div>`:'<p class="empty">No recipes match. Try a different search or category.</p>'}`;
}
function renderRecipeLibrary(d) {
  return `<div class="grid">
    <section class="card"><div class="card-head"><h2>Recipe library</h2>${button('Add recipe','recipe-edit','','small primary')}</div>
      <label class="field-label">Search the library<input class="input" id="recipe-search" type="search" value="${esc(recipeQuery)}" placeholder="Search by name or ingredient"></label>
      <div class="filters gap">${['All',...mealSlots,'My recipes'].map(s=>`<button type="button" class="btn small" data-action="recipe-category" data-id="${s}" aria-pressed="${s===recipeCategory}">${s}</button>`).join('')}</div>
      <div id="recipe-results">${renderRecipeResults(d)}</div>
      <p class="note">Recipe nutrition is estimated per serving. Use package labels for your exact ingredients.</p>${links('macros')}</section>
    <div class="stack"><section class="card"><div class="card-head"><h2>Meal plan</h2></div>${renderPlannedMeals(d)}</section>${renderRecommendations()}</div>
    </div>`;
}
function renderFood() {
  const d=day();
  return `${head('Food','Choose ideas, then log your portions when you eat.',button('Food reminder','routine-reminder','rem-pack'))}${dateNav()}
    <div class="filters food-tabs" aria-label="Food sections">
      <button class="btn" type="button" data-action="food-overview" aria-pressed="${foodPanel==='log'}">Daily log</button>
      <button class="btn" type="button" data-action="food-recipes" data-id="All" aria-pressed="${foodPanel==='recipes'}">Recipes</button>
    </div>
    ${foodPanel==='recipes'?renderRecipeLibrary(d):renderFoodOverview(d)}`;
}

function selectRecipeCatalog(category='All',query='') {
  foodPanel='recipes'; recipeCategory=category; recipeQuery=query;
  render();
  document.querySelector('#recipe-search')?.focus({preventScroll:true});
}
function nutritionFields(values) {
  return `<fieldset class="form-grid nutrition-fields"><legend>Per serving <span class="micro"> (optional)</span></legend>
    ${nutrients.map(({name,unit,max},i)=>`<label class="field-label">${name} (${unit})<input name="nutrient${i}" class="input" type="number" inputmode="decimal" min="0" max="${max}" step="any" value="${values[i]??''}"></label>`).join('')}
    </fieldset>`;
}
function foodSlotField(value) {
  return `<label class="field-label">Meal<select class="input" name="slot">${mealSlots.map(s=>opt(s,s,value)).join('')}</select></label>`;
}
function openFoodLog(recipeId='',entryId='') {
  const entry=day().foodLog.find(e=>e.id===entryId);
  if(entryId&&!entry) return;
  const m=meal(recipeId);
  if(recipeId&&!m) return;
  const name=entry?.name??m?.[2]??'';
  const slot=entry?.slot??m?.[1]??'Breakfast';
  const servings=entry?.servings??1;
  const remove=entry?button('Remove entry','food-remove-entry',entry.id,'small danger'):'';
  openDialog(entry?'Edit food entry':'Log food',`<form data-form="log-food" data-id="${entry?.id??''}" class="stack">
    ${textField('Food or recipe','name',name,'Chicken rice bowl')}
    <div class="form-grid">${foodSlotField(slot)}
      <label class="field-label">Servings<input name="servings" class="input" type="number" inputmode="decimal" min="0.01" max="20" step="any" required value="${servings}"></label></div>
    ${nutritionFields(entry?.nutrition??normalizeNutrition(m?.[4]))}
    <p class="micro">Use the amounts for one serving. Leave unknown values blank.</p>
    ${dialogButtons(entry?'Save entry':'Log food',remove)}
    </form>`);
}
function openRecipeEditor(id='') {
  const m=state.recipes.find(recipe=>recipe[0]===id);
  if(id&&!m) return;
  openDialog(m?'Edit recipe':'Add a recipe',`<form data-form="edit-recipe" data-id="${m?.[0]??''}" class="stack">
    ${textField('Recipe name','name',m?.[2]??'','My chicken bowl')}${foodSlotField(m?.[1]??'Dinner')}
    ${notesField('Ingredients and directions','description',m?.[3]??'',700,3)}
    ${nutritionFields(normalizeNutrition(m?.[4]))}
    ${dialogButtons('Save recipe',m?button('Remove recipe','recipe-remove',m[0],'small danger'):'')}
    </form>`);
}
function formNutrition(data) {
  return normalizeNutrition(nutrients.map((_,i)=>{
    const value=data.get('nutrient'+i);
    return value===null||value===''?null:Number(value);
  }));
}

function handleTrackingAction(action,id) {
  switch(action) {
    case 'clear-check-in':
      changeDay().checkIn=emptyCheckIn();
      saveAndRender('Check-in cleared.');
      return true;
    case 'food-overview':
      foodPanel='log';
      render();
      document.querySelector('[data-action="food-overview"]')?.focus({preventScroll:true});
      return true;
    case 'food-recipes':
      selectRecipeCatalog(['All',...mealSlots].includes(id)?id:'All');
      return true;
    case 'food-view-recipe': {
      const m=meal(id);
      if(m) selectRecipeCatalog(m[1],m[2]);
      return true;
    }
    case 'recipe-category':
      if(['All',...mealSlots,'My recipes'].includes(id)){
        recipeCategory=id;
        render();
        document.querySelector('[data-action="recipe-category"][aria-pressed="true"]')?.focus({preventScroll:true});
      }
      return true;
    case 'food-log-recipe': openFoodLog(id); return true;
    case 'food-add-log': openFoodLog(); return true;
    case 'food-edit-log': openFoodLog('',id); return true;
    case 'food-remove-entry':
      changeDay().foodLog=day().foodLog.filter(f=>f.id!==id);
      dialog.close();
      saveAndRender('Food entry removed.');
      return true;
    case 'recipe-edit': openRecipeEditor(id); return true;
    case 'recipe-remove':
      confirmAction('Remove recipe','Remove this recipe from the library and any meal plans that use it? Food entries you already logged will stay.', 'confirm-recipe-remove',id);
      return true;
    case 'confirm-recipe-remove':
      state.recipes=state.recipes.filter(m=>m[0]!==id);
      for(const d of Object.values(state.days)){
        for(const slot of mealSlots) if(d.meals[slot]===id) delete d.meals[slot];
      }
      dialog.close();
      saveAndRender('Recipe removed from the library.');
      return true;
    default: return false;
  }
}

function saveCheckIn(data) {
  const raw=data.get('body-weight');
  const unit=data.get('body-unit')==='kg'?'kg':'lb';
  const weight=raw===null||raw===''?null:Number(raw);
  if(weight!==null&&!validBodyWeight(weight,unit)){
    announce(`Enter a weight between 0 and ${unit==='kg'?455:1000} ${unit}, or leave it blank.`);
    return null;
  }
  const previous=day().checkIn;
  const check=normalizeCheckIn({weight,unit,energy:data.get('energy'),appetite:data.get('appetite'),note:data.get('note')});
  if(!hasCheckIn(check)&&!hasCheckIn(previous)){
    announce('Enter a weight, pick a rating, or add a note.');
    return null;
  }
  state.checkInUnit=unit;
  changeDay().checkIn=check;
  return hasCheckIn(check)?'Check-in saved.':'Check-in cleared.';
}
function saveFoodEntry(data,id) {
  const name=clean(data.get('name')), slot=data.get('slot'), servings=Number(data.get('servings'));
  if(!name||!mealSlots.includes(slot)||!validServings(servings)){
    announce('Enter a food name, meal, and a serving amount between 0 and 20.');
    return null;
  }
  const entries=changeDay().foodLog;
  const index=entries.findIndex(e=>e.id===id);
  if(id&&index<0) return null;
  const entry={id:id||newId(),slot,name,servings,nutrition:formNutrition(data)};
  if(index<0) entries.push(entry); else entries[index]=entry;
  return index<0?'Food logged.':'Food entry updated.';
}
function saveRecipe(data,id) {
  const name=clean(data.get('name')),slot=data.get('slot');
  if(!name||!mealSlots.includes(slot)){
    announce('Enter a recipe name and choose a meal.');
    return null;
  }
  const index=state.recipes.findIndex(m=>m[0]===id);
  if(id&&index<0) return null;
  const recipe=[id||newId(),slot,name,clean(data.get('description'),700),formNutrition(data)];
  if(index<0) state.recipes.push(recipe);
  else {
    const oldSlot=state.recipes[index][1];
    state.recipes[index]=recipe;
    if(oldSlot!==slot) for(const d of Object.values(state.days)){
      if(d.meals[oldSlot]===id) {
        delete d.meals[oldSlot];
        if(!d.meals[slot]) d.meals[slot]=id;
      }
    }
  }
  foodPanel='recipes'; recipeCategory='My recipes'; recipeQuery='';
  return index<0?'Recipe saved.':'Recipe updated.';
}