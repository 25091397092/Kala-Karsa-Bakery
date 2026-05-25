<?php

class Preorder extends Model {
    protected $fillable = ['product_id','user_id','name','email','phone','quantity','status'];
    protected $casts = ['created_at' => 'datetime'];

    public function product() {
        return $this->belongsTo(Product::class);
    }
}