<!DOCTYPE html>
<h2>Preorder Dikonfirmasi!</h2>
<p>Halo {{ $preorder->name }},</p>
<p>Preorder kamu untuk <strong>{{ $preorder->product->name }}</strong> ({{ $preorder->quantity }} pcs) sudah kami terima.</p>
<p>Kami akan menghubungi kamu saat produk siap dikirim.</p>