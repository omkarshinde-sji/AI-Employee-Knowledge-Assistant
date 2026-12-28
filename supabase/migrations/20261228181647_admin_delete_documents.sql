-- Admins can remove knowledge documents. Chunks cascade with the parent row.
grant delete on public.documents to authenticated;

create policy documents_delete_admin
  on public.documents for delete to authenticated
  using (
    exists (
      select 1
      from public.profiles p
      where p.id = (select auth.uid())
        and p.role = 'admin'
    )
  );
