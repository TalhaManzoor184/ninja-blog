<?php
/**
 * PowerApps Ninja theme functions.
 *
 * @package powerapps-ninja
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'PN_VERSION', '1.1.0' );

/* ------------------------------------------------------------------ setup */

add_action( 'after_setup_theme', function () {
	load_theme_textdomain( 'powerapps-ninja', get_template_directory() . '/languages' );
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'automatic-feed-links' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'align-wide' );
	add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script', 'navigation-widgets' ) );
	add_theme_support( 'custom-logo', array( 'height' => 64, 'width' => 64, 'flex-width' => true ) );
	add_theme_support( 'editor-styles' );
	add_editor_style( 'style.css' );
	add_image_size( 'pn-card', 640, 360, true );
	register_nav_menus(
		array(
			'primary' => __( 'Header menu', 'powerapps-ninja' ),
			'footer'  => __( 'Footer: Company links', 'powerapps-ninja' ),
		)
	);
} );

add_action( 'wp_enqueue_scripts', function () {
	wp_enqueue_style( 'powerapps-ninja', get_stylesheet_uri(), array(), PN_VERSION );
	if ( is_singular() && comments_open() && get_option( 'thread_comments' ) ) {
		wp_enqueue_script( 'comment-reply' );
	}
} );

// Lighter pages: no emoji script.
remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
remove_action( 'wp_print_styles', 'print_emoji_styles' );

add_filter( 'excerpt_length', function () {
	return 26;
} );
add_filter( 'excerpt_more', function () {
	return '…';
} );

/* ------------------------------------------------------------ customizer */

/**
 * Theme settings with their defaults (Appearance > Customize > PowerApps Ninja).
 */
function pn_defaults() {
	return array(
		'pn_tools_url'      => home_url( '/' ),
		'pn_footer_about'   => 'Free, private tools and step-by-step guides for Power Apps, Power Automate, Power Pages and Dynamics 365 makers and developers.',
		'pn_address'        => 'Unit 2, 520 Sherbrook St, ON K9J 2P3, Canada',
		'pn_phone'          => '+1 (519) 580-9773',
		'pn_email'          => 'info@thepowerappsninja.com',
		'pn_author_bio'     => 'Microsoft Power Platform and Dynamics 365 consultant. Writes hands-on guides from real client projects: Power Apps, Power Automate, Power Pages, Dataverse and Dynamics 365 CE.',
		'pn_adsense_client' => 'ca-pub-2449623955405351',
		'pn_ad_slot_sidebar' => '',
		'pn_ad_slot_article' => '',
	);
}

function pn_opt( $key ) {
	$d = pn_defaults();
	return get_theme_mod( $key, isset( $d[ $key ] ) ? $d[ $key ] : '' );
}

add_action( 'customize_register', function ( $wp_customize ) {
	$wp_customize->add_section( 'pn_theme', array( 'title' => __( 'PowerApps Ninja', 'powerapps-ninja' ), 'priority' => 30 ) );
	$fields = array(
		'pn_tools_url'      => array( __( 'Tools site address', 'powerapps-ninja' ), 'url', 'esc_url_raw' ),
		'pn_footer_about'   => array( __( 'Footer text', 'powerapps-ninja' ), 'textarea', 'sanitize_textarea_field' ),
		'pn_address'        => array( __( 'Address', 'powerapps-ninja' ), 'textarea', 'sanitize_textarea_field' ),
		'pn_phone'          => array( __( 'Phone', 'powerapps-ninja' ), 'text', 'sanitize_text_field' ),
		'pn_email'          => array( __( 'Email', 'powerapps-ninja' ), 'email', 'sanitize_email' ),
		'pn_author_bio'     => array( __( 'Author bio when the user profile has none', 'powerapps-ninja' ), 'textarea', 'sanitize_textarea_field' ),
		'pn_adsense_client' => array( __( 'AdSense publisher ID (ca-pub-…). Leave empty if a plugin adds AdSense.', 'powerapps-ninja' ), 'text', 'sanitize_text_field' ),
		'pn_ad_slot_sidebar' => array( __( 'Ad unit ID for the right sidebar (numbers only, from AdSense → Ads → By ad unit). Desktop.', 'powerapps-ninja' ), 'text', 'pn_sanitize_slot' ),
		'pn_ad_slot_article' => array( __( 'Ad unit ID inside the article, after the introduction. Shows on all screens.', 'powerapps-ninja' ), 'text', 'pn_sanitize_slot' ),
	);
	$d = pn_defaults();
	foreach ( $fields as $id => $f ) {
		$wp_customize->add_setting( $id, array( 'default' => $d[ $id ], 'sanitize_callback' => $f[2] ) );
		$wp_customize->add_control( $id, array( 'label' => $f[0], 'section' => 'pn_theme', 'type' => $f[1] ) );
	}
} );

/* --------------------------------------------------------------- AdSense */

function pn_sanitize_slot( $v ) {
	return preg_replace( '/\D/', '', (string) $v );
}

add_action( 'widgets_init', function () {
	register_sidebar(
		array(
			'id'            => 'pn-sidebar-ad',
			'name'          => __( 'Right sidebar ad (300 px wide, sticky)', 'powerapps-ninja' ),
			'description'   => __( 'Paste an ad code in a Custom HTML widget. Used instead of the sidebar ad unit ID from Customize.', 'powerapps-ninja' ),
			'before_widget' => '<div class="ad-widget">',
			'after_widget'  => '</div>',
		)
	);
	register_sidebar(
		array(
			'id'            => 'pn-article-ad',
			'name'          => __( 'In-article ad (after the introduction)', 'powerapps-ninja' ),
			'description'   => __( 'Paste an ad code in a Custom HTML widget. Used instead of the in-article ad unit ID from Customize.', 'powerapps-ninja' ),
			'before_widget' => '<div class="ad-widget">',
			'after_widget'  => '</div>',
		)
	);
} );

/**
 * An ad place: the widget area if it has widgets, else an AdSense unit when an ad unit ID is set,
 * else (only for admins) a dashed marker showing where the ad will go. Visitors never see an empty box.
 *
 * @param string $where 'sidebar' or 'article'.
 */
function pn_ad( $where ) {
	$area   = 'sidebar' === $where ? 'pn-sidebar-ad' : 'pn-article-ad';
	$slot   = pn_opt( 'sidebar' === $where ? 'pn_ad_slot_sidebar' : 'pn_ad_slot_article' );
	$client = trim( (string) pn_opt( 'pn_adsense_client' ) );
	$label  = '<span class="ad-label">' . esc_html__( 'Advertisement', 'powerapps-ninja' ) . '</span>';
	if ( is_active_sidebar( $area ) ) {
		ob_start();
		dynamic_sidebar( $area );
		return '<aside class="ad-box ad-' . esc_attr( $where ) . '" aria-label="' . esc_attr__( 'Advertisement', 'powerapps-ninja' ) . '">' . $label . ob_get_clean() . '</aside>';
	}
	if ( $slot && preg_match( '/^ca-pub-\d{10,20}$/', $client ) ) {
		$format = 'sidebar' === $where ? 'vertical' : 'auto';
		return '<aside class="ad-box ad-' . esc_attr( $where ) . '" aria-label="' . esc_attr__( 'Advertisement', 'powerapps-ninja' ) . '">' . $label
			. '<ins class="adsbygoogle" style="display:block" data-ad-client="' . esc_attr( $client ) . '" data-ad-slot="' . esc_attr( $slot ) . '" data-ad-format="' . $format . '" data-full-width-responsive="true"></ins>'
			. '<script>(adsbygoogle=window.adsbygoogle||[]).push({});</script></aside>';
	}
	if ( current_user_can( 'edit_theme_options' ) ) {
		return '<aside class="ad-box ad-' . esc_attr( $where ) . ' ad-placeholder">' . esc_html(
			'sidebar' === $where ? __( 'Ad space 300 × 600 (only admins see this). Set it in Customize → PowerApps Ninja or Widgets.', 'powerapps-ninja' )
				: __( 'In-article ad space (only admins see this). Set it in Customize → PowerApps Ninja or Widgets.', 'powerapps-ninja' )
		) . '</aside>';
	}
	return '';
}

/** Put the in-article ad after the introduction (before the second H2), or after the 3rd paragraph. */
add_filter( 'the_content', function ( $content ) {
	if ( ! is_singular( 'post' ) || ! in_the_loop() || ! is_main_query() || get_the_ID() !== get_queried_object_id() ) {
		return $content;
	}
	$ad = pn_ad( 'article' );
	if ( ! $ad ) {
		return $content;
	}
	$parts = preg_split( '#(?=<h2[\s>])#i', $content );
	if ( count( $parts ) >= 3 ) {
		$parts[1] .= $ad;
		return implode( '', $parts );
	}
	$n = 0;
	return preg_replace_callback( '#</p>#i', function ( $m ) use ( &$n, $ad ) {
		return ( 3 === ++$n ) ? $m[0] . $ad : $m[0];
	}, $content );
}, 25 );

add_action( 'wp_head', function () {
	$client = trim( (string) pn_opt( 'pn_adsense_client' ) );
	if ( ! preg_match( '/^ca-pub-\d{10,20}$/', $client ) ) {
		return;
	}
	printf( '<meta name="google-adsense-account" content="%s">' . "\n", esc_attr( $client ) );
	printf(
		'<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=%s" crossorigin="anonymous"></script>' . "\n",
		esc_attr( $client )
	);
}, 1 );

/* ------------------------------------------------------------- helpers */

/** Link to a page of the tools site, e.g. pn_tool_url( 'json-formatter/' ). */
function pn_tool_url( $path = '' ) {
	return trailingslashit( pn_opt( 'pn_tools_url' ) ) . ltrim( $path, '/' );
}

/** Tool categories and popular tools, as on the tools site. */
function pn_tool_categories() {
	return array(
		'power-fx'        => 'Power Fx',
		'color'           => 'Color',
		'json'            => 'JSON',
		'encoding'        => 'Encoding',
		'security'        => 'Security',
		'web-development' => 'Web Development',
	);
}

function pn_popular_tools() {
	return array(
		'power-fx-cheat-sheet'     => 'Power Fx Cheat Sheet',
		'power-fx-formula-checker' => 'Power Fx Formula Checker',
		'json-formatter'           => 'JSON Formatter',
		'base64-decoder'           => 'Base64 Decoder',
		'color-picker'             => 'Color Picker',
		'jwt-decoder'              => 'JWT Decoder',
	);
}

function pn_logo_svg() {
	return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect width="64" height="64" rx="14" fill="#742774"/><rect y="24" width="64" height="16" fill="#fff"/><circle cx="24" cy="32" r="3.5" fill="#742774"/><circle cx="40" cy="32" r="3.5" fill="#742774"/></svg>';
}

/** Menu fallback: the tools site's categories. */
function pn_primary_fallback() {
	echo '<ul class="menu">';
	foreach ( pn_tool_categories() as $slug => $name ) {
		printf( '<li><a href="%s">%s</a></li>', esc_url( pn_tool_url( 'tools/' . $slug . '/' ) ), esc_html( $name ) );
	}
	echo '</ul>';
}

/** Footer company links fallback. */
function pn_footer_fallback() {
	$links = array(
		'about/'          => __( 'About', 'powerapps-ninja' ),
		'blog/'           => __( 'Blog', 'powerapps-ninja' ),
		'contact/'        => __( 'Contact', 'powerapps-ninja' ),
		'privacy-policy/' => __( 'Privacy Policy', 'powerapps-ninja' ),
		'terms/'          => __( 'Terms & Conditions', 'powerapps-ninja' ),
		'cookie-policy/'  => __( 'Cookie Policy', 'powerapps-ninja' ),
	);
	echo '<ul>';
	foreach ( $links as $path => $label ) {
		printf( '<li><a href="%s">%s</a></li>', esc_url( pn_tool_url( $path ) ), esc_html( $label ) );
	}
	echo '</ul>';
}

function pn_reading_minutes( $post = null ) {
	$words = str_word_count( wp_strip_all_tags( get_post_field( 'post_content', $post ) ) );
	return max( 1, (int) round( $words / 220 ) );
}

/** "Updated 3 Dec 2026" when the post changed after publishing, else the publish date. */
function pn_post_date() {
	$pub = get_the_date( 'U' );
	$mod = get_the_modified_date( 'U' );
	if ( $mod - $pub > DAY_IN_SECONDS ) {
		return sprintf(
			'%s <time datetime="%s">%s</time>',
			esc_html__( 'Updated', 'powerapps-ninja' ),
			esc_attr( get_the_modified_date( 'c' ) ),
			esc_html( get_the_modified_date() )
		);
	}
	return sprintf( '<time datetime="%s">%s</time>', esc_attr( get_the_date( 'c' ) ), esc_html( get_the_date() ) );
}

function pn_primary_category( $post = null ) {
	$cats = get_the_category( $post ? $post->ID : 0 );
	foreach ( $cats as $c ) {
		if ( 'uncategorized' !== $c->slug ) {
			return $c;
		}
	}
	return $cats ? $cats[0] : null;
}

function pn_breadcrumbs() {
	$items = array( array( __( 'Home', 'powerapps-ninja' ), pn_tool_url() ), array( __( 'Blog', 'powerapps-ninja' ), pn_tool_url( 'blog/' ) ) );
	if ( is_single() ) {
		$c = pn_primary_category();
		if ( $c ) {
			$items[] = array( $c->name, get_category_link( $c ) );
		}
		$items[] = array( get_the_title(), '' );
	} elseif ( is_category() || is_tag() || is_author() || is_date() ) {
		$items[] = array( wp_strip_all_tags( get_the_archive_title() ), '' );
	} elseif ( is_search() ) {
		$items[] = array( __( 'Search', 'powerapps-ninja' ), '' );
	} elseif ( is_page() ) {
		$items   = array( array( __( 'Home', 'powerapps-ninja' ), pn_tool_url() ), array( get_the_title(), '' ) );
	}
	echo '<nav class="crumbs" aria-label="' . esc_attr__( 'Breadcrumb', 'powerapps-ninja' ) . '">';
	$last = count( $items ) - 1;
	foreach ( $items as $i => $it ) {
		if ( $i ) {
			echo ' / ';
		}
		if ( $it[1] && $i !== $last ) {
			printf( '<a href="%s">%s</a>', esc_url( $it[1] ), esc_html( $it[0] ) );
		} else {
			printf( '<span aria-current="page">%s</span>', esc_html( $it[0] ) );
		}
	}
	echo '</nav>';
}

/* ------------------------------------------------ table of contents */

/**
 * Gives every H2 in a post an id (keeping existing ones) and collects them for the table of contents.
 */
function pn_toc_prepare( $content ) {
	// Only the main post's content counts: excerpts of related posts also run this filter.
	if ( ! is_singular( 'post' ) || ! in_the_loop() || ! is_main_query() || get_the_ID() !== get_queried_object_id() ) {
		return $content;
	}
	$GLOBALS['pn_toc_items'] = array();
	$used = array();
	return preg_replace_callback(
		'#<h2([^>]*)>(.*?)</h2>#is',
		function ( $m ) use ( &$used ) {
			$attrs = $m[1];
			$text  = trim( wp_strip_all_tags( $m[2] ) );
			if ( '' === $text ) {
				return $m[0];
			}
			if ( preg_match( '/\sid=["\']([^"\']+)["\']/i', $attrs, $idm ) ) {
				$id = $idm[1];
			} else {
				$id    = sanitize_title( $text );
				$id    = $id ? $id : 'section';
				$base  = $id;
				$n     = 2;
				while ( isset( $used[ $id ] ) ) {
					$id = $base . '-' . $n++;
				}
				$attrs .= ' id="' . esc_attr( $id ) . '"';
			}
			$used[ $id ]       = true;
			$GLOBALS['pn_toc_items'][] = array( $id, $text );
			return '<h2' . $attrs . '>' . $m[2] . '</h2>';
		},
		$content
	);
}
add_filter( 'the_content', 'pn_toc_prepare', 20 );

function pn_toc_html( $open = false ) {
	$toc = isset( $GLOBALS['pn_toc_items'] ) ? $GLOBALS['pn_toc_items'] : array();
	if ( count( $toc ) < 3 ) {
		return '';
	}
	$html = '<details class="toc"' . ( $open ? ' open' : '' ) . '><summary>' . esc_html__( 'On this page', 'powerapps-ninja' ) . '</summary><ol>';
	foreach ( $toc as $t ) {
		$html .= '<li><a href="#' . esc_attr( $t[0] ) . '">' . esc_html( $t[1] ) . '</a></li>';
	}
	return $html . '</ol></details>';
}

/* ------------------------------------------------------- post parts */

function pn_card( $heading = 'h2' ) {
	$cat = pn_primary_category();
	echo '<article class="postcard">';
	if ( has_post_thumbnail() ) {
		echo '<div class="thumb">';
		the_post_thumbnail( 'pn-card', array( 'loading' => 'lazy', 'alt' => '' ) );
		echo '</div>';
	} else {
		echo '<div class="thumb placeholder" aria-hidden="true">' . esc_html( $cat ? $cat->name : get_bloginfo( 'name' ) ) . '</div>';
	}
	echo '<div class="pc">';
	if ( $cat ) {
		printf( '<a class="chip" href="%s">%s</a>', esc_url( get_category_link( $cat ) ), esc_html( $cat->name ) );
	}
	printf( '<%1$s><a href="%2$s">%3$s</a></%1$s>', tag_escape( $heading ), esc_url( get_permalink() ), esc_html( get_the_title() ) );
	echo '<p>' . esc_html( wp_strip_all_tags( get_the_excerpt() ) ) . '</p>';
	echo '<div class="meta">' . pn_post_date() . ' · ' . esc_html( sprintf( _n( '%d min read', '%d min read', pn_reading_minutes(), 'powerapps-ninja' ), pn_reading_minutes() ) ) . '</div>';
	echo '</div></article>';
}

function pn_author_box() {
	$id   = get_the_author_meta( 'ID' );
	$name = get_the_author_meta( 'display_name' );
	$bio  = get_the_author_meta( 'description' );
	if ( ! $bio ) {
		$bio = pn_opt( 'pn_author_bio' );
	}
	?>
	<section class="author-box" aria-label="<?php esc_attr_e( 'About the author', 'powerapps-ninja' ); ?>">
		<?php echo get_avatar( $id, 72, '', $name ); ?>
		<div>
			<p class="label"><?php esc_html_e( 'Written by', 'powerapps-ninja' ); ?></p>
			<h2><a href="<?php echo esc_url( get_author_posts_url( $id ) ); ?>"><?php echo esc_html( $name ); ?></a></h2>
			<p><?php echo esc_html( $bio ); ?></p>
		</div>
	</section>
	<?php
}

function pn_related_posts() {
	$cat = pn_primary_category();
	$q   = new WP_Query(
		array(
			'post_type'           => 'post',
			'posts_per_page'      => 3,
			'post__not_in'        => array( get_the_ID() ),
			'cat'                 => $cat ? $cat->term_id : 0,
			'ignore_sticky_posts' => true,
			'no_found_rows'       => true,
		)
	);
	if ( ! $q->have_posts() && $cat ) { // nothing else in this category yet: show the latest guides
		$q = new WP_Query(
			array(
				'post_type'           => 'post',
				'posts_per_page'      => 3,
				'post__not_in'        => array( get_the_ID() ),
				'ignore_sticky_posts' => true,
				'no_found_rows'       => true,
			)
		);
	}
	if ( ! $q->have_posts() ) {
		return;
	}
	echo '<section class="related" aria-labelledby="related-h"><h2 id="related-h">' . esc_html__( 'Related guides', 'powerapps-ninja' ) . '</h2><div class="grid">';
	while ( $q->have_posts() ) {
		$q->the_post();
		pn_card( 'h3' );
	}
	echo '</div></section>';
	wp_reset_postdata();
}

/** Comments: a gentle default. */
add_filter( 'comment_form_defaults', function ( $d ) {
	$d['title_reply'] = __( 'Leave a comment', 'powerapps-ninja' );
	return $d;
} );
