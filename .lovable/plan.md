

## Problem

The `ProfileEditor` component stores the designer profile in local state (`useState` + `useEffect`). When the visibility toggle is clicked:

1. The database is updated correctly
2. `queryClient.invalidateQueries` is called for `['designer-profile']` -- but this query key is used by the **public** profile hook (`useDesignerProfile`), not by the ProfileEditor itself
3. The local `fullDesignerProfile` state is never updated, so the Switch stays visually unchanged until the page is refreshed

This same pattern may cause issues with other dashboard interactions that modify `fullDesignerProfile` fields.

## Solution

Update the `onToggleVisibility` handlers to **optimistically update local state** immediately after the database write succeeds, so the UI reflects the change instantly.

### Technical Details

**File: `src/pages/dashboard/ProfileEditor.tsx`**

For both toggle handlers (student ~line 569, award_winner ~line 614):

1. After the successful `supabase.update()` call, update the local `fullDesignerProfile` state with the new value:

```typescript
onToggleVisibility={async (visible) => {
  const { error } = await supabase
    .from('designer_profiles')
    .update({ show_student: visible })
    .eq('id', fullDesignerProfile.id);
  if (!error) {
    setFullDesignerProfile(prev => prev ? { ...prev, show_student: visible } : prev);
  }
  queryClient.invalidateQueries({ queryKey: ['designer-profile'] });
}}
```

Same pattern for `show_award_winner`.

2. Remove the `as any` type casts on `show_student` and `show_award_winner` since these columns now exist in the generated types.

This is a small, targeted fix -- two toggle handlers get ~2 lines added each to update local state on success.
